from django.conf import settings
from django.db import models


# Este modelo extiende al usuario base de Django con datos de negocio
# que no conviene mezclar directamente con la tabla auth_user.
class Profile(models.Model):
    # Relacion 1 a 1: cada usuario del sistema tiene un solo perfil.
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    # Aqui guardamos la informacion visible y operativa del usuario.
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    phone = models.CharField(max_length=30, blank=True)
    address = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)
    # Fechas utiles para auditoria y seguimiento de cambios.
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Esta representacion ayuda en admin, logs y depuracion.
    def __str__(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()
