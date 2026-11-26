-- GreenAir AI - Datos Semilla Iniciales (Asunción y Gran Asunción, Paraguay)
-- Ejecuta este script después de schema.sql en el SQL Editor de Supabase.

INSERT INTO public.recreational_spaces (
  id,
  name,
  address,
  contact,
  latitude,
  longitude,
  activities,
  schedule,
  accessibility,
  has_accessible_trails,
  services,
  description
)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Parque Ñu Guasu',
    'Av. Autopista Silvio Pettirossi, Luque / Asunción',
    '+595 21 645 120 · mopc.gov.py',
    -25.263600,
    -57.530000,
    ARRAY['Caminata', 'Ciclismo', 'Running', 'Deportes', 'Picnic'],
    '05:00 - 21:30 (Lunes a Domingo)',
    ARRAY['Senderos accesibles', 'Rampas de acceso', 'Baños adaptados', 'Estacionamiento accesible'],
    TRUE,
    ARRAY['Estacionamiento', 'Bebederos', 'Sanitarios', 'Canchas deportivas', 'Alquiler de bicicletas', 'Seguridad 24h'],
    'Principal parque metropolitano de área verde continua con circuito pavimentado de 5 km ideal para caminatas, ciclismo y recreación familiar.'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Parque de la Salud (IPS)',
    'Av. Sargento Marecos y Federación Rusa, Barrio Santo Domingo, Asunción',
    '+595 21 290 136 · ips.gov.py',
    -25.274700,
    -57.571800,
    ARRAY['Caminata', 'Yoga', 'Running', 'Gimnasia al aire libre'],
    '05:00 - 21:00 (Lunes a Domingo)',
    ARRAY['Senderos accesibles', 'Rampas de acceso', 'Señalización táctil', 'Baños adaptados'],
    TRUE,
    ARRAY['Bebederos', 'Sanitarios', 'Estacionamiento', 'Primeros auxilios', 'Máquinas de ejercicio'],
    'Espacio arbolado enfocado en bienestar físico, con circuito peatonal llano y pavimentado apto para sillas de ruedas y adultos mayores.'
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Parque Guasu Metropolitano',
    'Av. Madame Lynch casi Autopista, Asunción',
    '+595 21 670 310 · mades.gov.py',
    -25.258400,
    -57.542500,
    ARRAY['Senderismo', 'Avistamiento de aves', 'Ciclismo', 'Caminata'],
    '05:30 - 20:00 (Lunes a Domingo)',
    ARRAY['Estacionamiento accesible', 'Área de descanso sombreada'],
    FALSE,
    ARRAY['Estacionamiento', 'Sanitarios', 'Miradores de fauna', 'Guardaparques'],
    'Reserva urbana de humedales y senderos naturales de tierra con rica biodiversidad de aves y vegetación nativa del arroyo Itay.'
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'Costanera de Asunción — Parque Bicentenario',
    'Av. Costanera José Asunción Flores, Bahía de Asunción',
    '+595 21 663 300 · asuncion.gov.py',
    -25.276800,
    -57.628500,
    ARRAY['Ciclismo', 'Caminata', 'Patín / Skate', 'Picnic', 'Eventos culturales'],
    'Abierto 24 horas',
    ARRAY['Senderos accesibles', 'Rampas de acceso', 'Veredas niveladas'],
    TRUE,
    ARRAY['Ciclovía iluminada', 'Alquiler de bicicletas', 'Puestos gastronómicos', 'Sanitarios', 'Vigilancia municipal'],
    'Paseo ribereño amplio frente a la Bahía de Asunción con bicisenda continua, veredas accesibles y espacios abiertos al viento del río Paraguay.'
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'Jardín Botánico y Zoológico de Asunción',
    'Av. Primer Presidente y Artigas, Barrio Santísima Trinidad, Asunción',
    '+595 21 290 480 · asuncion.gov.py',
    -25.255400,
    -57.570700,
    ARRAY['Senderismo', 'Picnic', 'Educación ambiental', 'Caminata', 'Avistamiento de aves'],
    '08:00 - 17:00 (Martes a Domingo)',
    ARRAY['Senderos accesibles', 'Rampas en zona histórica', 'Estacionamiento accesible'],
    TRUE,
    ARRAY['Museo Histórico', 'Sanitarios', 'Áreas de picnic', 'Estacionamiento', 'Guías ambientales'],
    'Pulmón verde histórico de más de 240 hectáreas con bosque nativo, herbarios, senderos sombreados y áreas recreativas.'
  ),
  (
    '11111111-1111-4111-8111-111111111106',
    'Parque Carlos Antonio López',
    'Av. Carlos Antonio López y Testanova, Barrio Sajonia, Asunción',
    '+595 21 421 890 · asuncion.gov.py',
    -25.284500,
    -57.656200,
    ARRAY['Deportes', 'Caminata', 'Juegos infantiles', 'Picnic'],
    '06:00 - 22:00 (Lunes a Domingo)',
    ARRAY['Rampas de acceso'],
    FALSE,
    ARRAY['Canchas multiuso', 'Parque infantil', 'Iluminación nocturna', 'Bancos'],
    'Parque elevado tradicional del barrio Sajonia con vistas panorámicas de la ciudad, árboles añosos y áreas deportivas barriales.'
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  contact = EXCLUDED.contact,
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  activities = EXCLUDED.activities,
  schedule = EXCLUDED.schedule,
  accessibility = EXCLUDED.accessibility,
  has_accessible_trails = EXCLUDED.has_accessible_trails,
  services = EXCLUDED.services,
  description = EXCLUDED.description;
