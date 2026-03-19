from django.contrib.auth.models import User
from rest_framework import serializers


# Este serializer valida solo la parte del perfil para poder reutilizarla
# al crear administradores y usuarios normales.
class ProfileInputSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True)
    address = serializers.CharField(max_length=255, required=False, allow_blank=True)


# Este bloque describe el payload que el frontend debe enviar
# cuando crea un usuario con perfil y roles.
class BootstrapAdminSerializer(serializers.Serializer):
    email = serializers.EmailField()
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(min_length=8, max_length=128, write_only=True)
    profile = ProfileInputSerializer()
    role_names = serializers.ListField(
        child=serializers.CharField(max_length=50),
        required=False,
        default=list,
    )


# Este serializer sirve para actualizar un usuario existente.
# Permite cambiar datos base, perfil, roles y estado activo.
class UserUpdateSerializer(serializers.Serializer):
    email = serializers.EmailField()
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(
        min_length=8,
        max_length=128,
        write_only=True,
        required=False,
        allow_blank=True,
    )
    is_active = serializers.BooleanField(required=False, default=True)
    profile = ProfileInputSerializer()
    role_names = serializers.ListField(
        child=serializers.CharField(max_length=50),
        required=False,
        default=list,
    )


# Serializer simple para exponer los roles disponibles del sistema.
class RoleSerializer(serializers.Serializer):
    name = serializers.CharField()
    label = serializers.CharField()


# Este serializer convierte el usuario de Django a un JSON util para la web.
# Aqui decidimos exactamente que datos salen del backend.
class UserSerializer(serializers.ModelSerializer):
    roles = serializers.SerializerMethodField()
    profile = serializers.SerializerMethodField()

    # Meta le dice a DRF que modelo usamos y que campos expondremos.
    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "is_active",
            "is_superuser",
            "roles",
            "profile",
        )

    # Los roles viven en los grupos de Django; aqui los transformamos
    # en una lista simple que el frontend puede pintar facilmente.
    def get_roles(self, obj):
        return list(obj.groups.values_list("name", flat=True))

    # El perfil es una relacion separada, asi que aqui lo adaptamos
    # a una estructura JSON amigable para la interfaz.
    def get_profile(self, obj):
        profile = getattr(obj, "profile", None)
        if not profile:
            return None
        return {
            "first_name": profile.first_name,
            "last_name": profile.last_name,
            "phone": profile.phone,
            "address": profile.address,
        }
