Panel local de contenido

Edita únicamente localAdminPanel.json para cambiar textos, imágenes, entrenadores, programas, tarifas y horarios.

Reglas rápidas:
- Mantener nombres de claves tal cual.
- Rutas de imágenes deben apuntar a /imagenes/... (archivos en public/imagenes).
- pricingPlans, schedule, trainers, trainingPrograms y carouselImages deben ser arrays.
- trainers[].profession define la etiqueta de profesión que se muestra sobre la foto en la portada.
- brand.headerLogoSrc controla el logo de la cabecera.
- brand.heroLogoSrc controla el logo grande de la página de inicio.
- contactPage.phones es la única fuente de los teléfonos (cabecera, pie, contacto y widget flotante).
- contactPage.email y contactPage.address se muestran en la página /contacto; el mapa embebido se construye a partir de la dirección.
- contactPage.formspreeEndpoint define el endpoint de envío del formulario de contacto.
- contactPage.antiSpamMinSubmitDelayMs define el retraso mínimo para enviar el formulario (en milisegundos).
- Cada entrada de pricingPlans usa name, price, period, bonuses y features (lista de ventajas) para las tarjetas de tarifas.
- trainingPrograms[].href permite que cada tarjeta de entrenamiento enlace a una tarifa concreta.
- legalItems[] controla los textos legales del footer (id, title y text).
