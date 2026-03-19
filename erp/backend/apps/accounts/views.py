from django.contrib.auth.models import Group, User
from django.shortcuts import get_object_or_404
from django.db import transaction
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView

from apps.accounts.models import Profile
from apps.accounts.serializers import (
    BootstrapAdminSerializer,
    RoleSerializer,
    UserSerializer,
    UserUpdateSerializer,
)


DEFAULT_ROLES = [
    ("admin", "Administrador"),
    ("caja", "Caja"),
    ("vendedor", "Vendedor"),
    ("bodega", "Bodega"),
    ("asistente", "Asistente"),
]


# Esta vista usa el mecanismo JWT ya resuelto por SimpleJWT.
# Su trabajo es autenticar y devolver access/refresh tokens.
class LoginView(TokenObtainPairView):
    serializer_class = TokenObtainPairSerializer


def ensure_default_roles():
    # Este helper garantiza que los roles base del ERP existan siempre.
    for role_name, _label in DEFAULT_ROLES:
        Group.objects.get_or_create(name=role_name)


def _sync_user_roles(user: User, role_names: list[str]) -> None:
    # Aqui reemplazamos todos los roles actuales por la nueva seleccion.
    user.groups.clear()
    for role_name in role_names:
        group, _created = Group.objects.get_or_create(name=role_name.lower())
        user.groups.add(group)


# Este endpoint existe para crear el primer administrador del sistema.
# Se deja abierto porque se usa al arrancar el proyecto por primera vez.
@api_view(["POST"])
@permission_classes([permissions.AllowAny])
@transaction.atomic
def bootstrap_admin(request):
    ensure_default_roles()

    # Primero validamos que el JSON entrante tenga forma correcta.
    serializer = BootstrapAdminSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    # Evitamos duplicados por username, que es una llave natural del login.
    if User.objects.filter(
        username=serializer.validated_data["username"]
    ).exists():
        return Response(
            {"detail": "Ya existe un usuario con ese username."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Tambien protegemos el email para no repetir usuarios logicamente iguales.
    if User.objects.filter(email=serializer.validated_data["email"]).exists():
        return Response(
            {"detail": "Ya existe un usuario con ese email."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Creamos un superusuario de Django para acceso total a sistema y admin.
    user = User.objects.create_superuser(
        username=serializer.validated_data["username"],
        email=serializer.validated_data["email"],
        password=serializer.validated_data["password"],
        first_name=serializer.validated_data["profile"]["first_name"],
        last_name=serializer.validated_data["profile"]["last_name"],
    )
    # Luego creamos el perfil complementario que vive en nuestra app.
    profile = Profile.objects.create(
        user=user,
        first_name=serializer.validated_data["profile"]["first_name"],
        last_name=serializer.validated_data["profile"]["last_name"],
        phone=serializer.validated_data["profile"].get("phone", ""),
        address=serializer.validated_data["profile"].get("address", ""),
    )
    # Los roles se manejan con grupos de Django para no reinventar permisos.
    for role_name in serializer.validated_data.get("role_names", ["admin"]):
        group, _created = Group.objects.get_or_create(name=role_name.lower())
        user.groups.add(group)

    # Respondemos con el serializer de salida que usa el frontend.
    return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


# Este endpoint crea usuarios normales desde una sesion ya autenticada.
# Es la base del futuro modulo de gestion de usuarios.
@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@transaction.atomic
def create_user(request):
    ensure_default_roles()

    # Reutilizamos la misma estructura de entrada para no duplicar validacion.
    serializer = BootstrapAdminSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    # Reglas basicas de unicidad para el login.
    if User.objects.filter(
        username=serializer.validated_data["username"]
    ).exists():
        return Response(
            {"detail": "Ya existe un usuario con ese username."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(email=serializer.validated_data["email"]).exists():
        return Response(
            {"detail": "Ya existe un usuario con ese email."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Aqui se crea un usuario normal, no superusuario.
    user = User.objects.create_user(
        username=serializer.validated_data["username"],
        email=serializer.validated_data["email"],
        password=serializer.validated_data["password"],
        first_name=serializer.validated_data["profile"]["first_name"],
        last_name=serializer.validated_data["profile"]["last_name"],
        is_active=True,
    )
    # Y aqui se completa su informacion extendida de perfil.
    Profile.objects.create(
        user=user,
        first_name=serializer.validated_data["profile"]["first_name"],
        last_name=serializer.validated_data["profile"]["last_name"],
        phone=serializer.validated_data["profile"].get("phone", ""),
        address=serializer.validated_data["profile"].get("address", ""),
    )
    # Cada rol pedido se traduce en un grupo de Django.
    for role_name in serializer.validated_data.get("role_names", []):
        group, _created = Group.objects.get_or_create(name=role_name.lower())
        user.groups.add(group)

    return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


# Este endpoint lista usuarios para poblar la futura tabla del modulo.
@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def list_users(request):
    ensure_default_roles()
    users = User.objects.order_by("username").all()
    return Response(UserSerializer(users, many=True).data)


# Este endpoint expone los roles disponibles para combos o selects del frontend.
@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def list_roles(request):
    ensure_default_roles()
    roles = [{"name": name, "label": label} for name, label in DEFAULT_ROLES]
    return Response(RoleSerializer(roles, many=True).data)


# Este endpoint permite editar un usuario existente sin borrar su historial.
@api_view(["PUT"])
@permission_classes([permissions.IsAuthenticated])
@transaction.atomic
def update_user(request, user_id: int):
    ensure_default_roles()
    user = get_object_or_404(User, pk=user_id)
    serializer = UserUpdateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    if User.objects.exclude(pk=user.id).filter(
        username=serializer.validated_data["username"]
    ).exists():
        return Response(
            {"detail": "Ya existe un usuario con ese username."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.exclude(pk=user.id).filter(
        email=serializer.validated_data["email"]
    ).exists():
        return Response(
            {"detail": "Ya existe un usuario con ese email."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user.username = serializer.validated_data["username"]
    user.email = serializer.validated_data["email"]
    user.first_name = serializer.validated_data["profile"]["first_name"]
    user.last_name = serializer.validated_data["profile"]["last_name"]
    user.is_active = serializer.validated_data["is_active"]
    password = serializer.validated_data.get("password")
    if password:
        user.set_password(password)
    user.save()

    profile, _created = Profile.objects.get_or_create(user=user)
    profile.first_name = serializer.validated_data["profile"]["first_name"]
    profile.last_name = serializer.validated_data["profile"]["last_name"]
    profile.phone = serializer.validated_data["profile"].get("phone", "")
    profile.address = serializer.validated_data["profile"].get("address", "")
    profile.is_active = serializer.validated_data["is_active"]
    profile.save()

    _sync_user_roles(user, serializer.validated_data.get("role_names", []))
    return Response(UserSerializer(user).data)


# Desactivar no elimina datos; solo marca el usuario como inactivo.
@api_view(["PATCH"])
@permission_classes([permissions.IsAuthenticated])
@transaction.atomic
def toggle_user_status(request, user_id: int):
    user = get_object_or_404(User, pk=user_id)
    is_active = bool(request.data.get("is_active", False))

    user.is_active = is_active
    user.save(update_fields=["is_active"])

    profile = getattr(user, "profile", None)
    if profile:
        profile.is_active = is_active
        profile.save(update_fields=["is_active"])

    return Response(UserSerializer(user).data)


# Este endpoint devuelve el usuario autenticado actual.
# Se usa para pintar la sesion en el frontend.
@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def me(request):
    return Response(UserSerializer(request.user).data)
