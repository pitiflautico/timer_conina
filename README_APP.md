# 🍳 Multi Kitchen Timer - Temporizador de Cocina Offline

Aplicación de temporizador de cocina 100% offline para iOS y Android, desarrollada con React Native y Expo.

## 🎯 Características

- ✅ **Múltiples temporizadores simultáneos** - Gestiona hasta 4 temporizadores de forma gratuita, más con anuncios premium
- ✅ **100% Offline** - No requiere conexión a internet
- ✅ **Alarmas sonoras personalizables** - 6 sonidos diferentes para elegir
- ✅ **Vibración sincronizada** - Alertas hápticas cuando el temporizador termina
- ✅ **Notificaciones en segundo plano** - Recibe alertas incluso cuando la app está cerrada
- ✅ **Historial completo** - Revisa y repite temporizadores anteriores
- ✅ **Temas claro/oscuro** - Adaptable a tus preferencias
- ✅ **Interfaz intuitiva** - Diseño limpio y fácil de usar
- ✅ **Monetización con AdMob** - Banners, interstitials y rewarded ads

## 📱 Pantallas

### Home
- Lista de temporizadores activos
- Controles de play/pause/reset por temporizador
- Vista de progreso visual con colores
- Botón de acción flotante para crear nuevos timers

### Nuevo Temporizador
- Formulario intuitivo para configurar:
  - Nombre del plato/tarea
  - Duración (horas:minutos:segundos)
  - Color identificador
  - Sonido de alarma
  - Activar/desactivar vibración
- Presets rápidos (5min, 10min, 15min, 30min, 1h)

### Historial
- Lista de temporizadores completados
- Estadísticas de uso
- Botón para repetir temporizadores anteriores

### Ajustes
- Selección de tema (claro/oscuro/auto)
- Sonido predeterminado
- Configuración de pantalla siempre encendida
- Intensidad de vibración
- Prueba de alarma

## 🚀 Instalación

### Requisitos Previos

- Node.js 18+ instalado
- npm o yarn
- Expo CLI: `npm install -g expo-cli`
- Para iOS: Xcode (Mac solamente)
- Para Android: Android Studio

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
cd timer_conina
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar archivos de sonido**

Los archivos de sonido están como placeholders en `assets/sounds/`. Necesitas reemplazarlos con archivos MP3 reales:

- `alarm_default.mp3`
- `bell_soft.mp3`
- `oven_timer.mp3`
- `kitchen_beep.mp3`
- `chime.mp3` (Premium)
- `gong.mp3` (Premium)

Puedes descargar sonidos gratuitos de:
- [Freesound.org](https://freesound.org/)
- [Zapsplat.com](https://www.zapsplat.com/)
- [Mixkit.co](https://mixkit.co/free-sound-effects/)

4. **Configurar iconos de la app**

Reemplaza los archivos placeholder en `assets/`:
- `icon.png` (1024x1024)
- `splash.png` (1242x2436)
- `adaptive-icon.png` (1024x1024)
- `notification-icon.png` (48x48)
- `favicon.png` (32x32)

5. **Configurar AdMob**

Edita `src/constants/index.ts` y reemplaza los IDs de prueba con tus IDs de AdMob:

```typescript
export const AD_UNIT_IDS = {
  BANNER: __DEV__
    ? 'ca-app-pub-3940256099942544/6300978111'  // Test ID
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // Tu ID de producción
  INTERSTITIAL: __DEV__
    ? 'ca-app-pub-3940256099942544/1033173712'
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
  REWARDED: __DEV__
    ? 'ca-app-pub-3940256099942544/5224354917'
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
};
```

También actualiza los IDs en `app.json`:
```json
"ios": {
  "config": {
    "googleMobileAdsAppId": "ca-app-pub-XXXXX~XXXXX"
  }
},
"android": {
  "config": {
    "googleMobileAdsAppId": "ca-app-pub-XXXXX~XXXXX"
  }
}
```

## 🧪 Desarrollo

### Ejecutar en modo desarrollo

```bash
# Iniciar el servidor de desarrollo
npm start

# Ejecutar en iOS (requiere Mac)
npm run ios

# Ejecutar en Android
npm run android
```

### Probar con Expo Go

1. Instala Expo Go en tu dispositivo móvil
2. Ejecuta `npm start`
3. Escanea el código QR con tu cámara (iOS) o con Expo Go (Android)

## 📦 Compilación para Producción

### Usando EAS Build (Recomendado)

1. **Instalar EAS CLI**
```bash
npm install -g eas-cli
```

2. **Login en Expo**
```bash
eas login
```

3. **Configurar el proyecto**
```bash
eas build:configure
```

4. **Compilar para iOS**
```bash
eas build --platform ios
```

5. **Compilar para Android**
```bash
eas build --platform android
```

### Build Local

Para compilar localmente necesitas configurar los entornos nativos:

**iOS:**
```bash
npx expo prebuild --platform ios
npx pod-install
open ios/*.xcworkspace
```

**Android:**
```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```

## 🔧 Estructura del Proyecto

```
timer_conina/
├── App.tsx                      # Punto de entrada
├── app.json                     # Configuración de Expo
├── package.json                 # Dependencias
├── assets/                      # Recursos estáticos
│   ├── sounds/                  # Archivos de sonido
│   ├── icon.png
│   ├── splash.png
│   └── ...
├── src/
│   ├── components/              # Componentes reutilizables
│   │   ├── TimerCard.tsx
│   │   ├── SoundSelector.tsx
│   │   ├── AlarmModal.tsx
│   │   └── AdBanner.tsx
│   ├── constants/               # Constantes y configuración
│   │   ├── index.ts
│   │   └── theme.ts
│   ├── contexts/                # Context providers
│   │   ├── ThemeContext.tsx
│   │   └── TimerContext.tsx
│   ├── navigation/              # Navegación
│   │   └── AppNavigator.tsx
│   ├── screens/                 # Pantallas
│   │   ├── Home/
│   │   ├── NewTimer/
│   │   ├── History/
│   │   └── Settings/
│   ├── services/                # Servicios
│   │   ├── storage.ts
│   │   ├── soundPlayer.ts
│   │   ├── notifications.ts
│   │   ├── vibrationManager.ts
│   │   └── adsManager.ts
│   └── types/                   # TypeScript types
│       └── index.ts
```

## 🎨 Personalización

### Colores de Temporizadores

Edita `src/constants/index.ts` para cambiar la paleta de colores:

```typescript
export const TIMER_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#FFE66D', // Yellow
  // ... añade más colores
];
```

### Sonidos Disponibles

Agrega más sonidos editando el array en `src/constants/index.ts`:

```typescript
export const AVAILABLE_SOUNDS: Sound[] = [
  {
    id: 'nuevo_sonido',
    name: 'Nuevo Sonido',
    filename: 'nuevo_sonido.mp3',
    isPremium: false,
  },
  // ...
];
```

Y actualiza el mapeo en `src/services/soundPlayer.ts`.

## 🐛 Solución de Problemas

### Los sonidos no reproducen
- Verifica que los archivos MP3 estén en `assets/sounds/`
- Asegúrate de que los nombres de archivo coincidan con los definidos en `soundPlayer.ts`
- Comprueba los permisos de audio en el dispositivo

### Las notificaciones no aparecen
- Verifica que los permisos de notificaciones estén habilitados
- En iOS, las notificaciones no funcionan en el simulador
- Prueba en un dispositivo físico

### AdMob no muestra anuncios
- Verifica que los IDs de AdMob sean correctos
- En modo dev, se usan IDs de prueba automáticamente
- Los anuncios pueden tardar en cargar la primera vez

### Error de compilación en iOS
- Ejecuta `npx pod-install` en el directorio raíz
- Limpia el build: `cd ios && xcodebuild clean`
- Reinicia Xcode

### Error de compilación en Android
- Limpia el build: `cd android && ./gradlew clean`
- Verifica la versión de Gradle en `android/gradle/wrapper/gradle-wrapper.properties`

## 📝 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📧 Contacto

Para preguntas o soporte, abre un issue en el repositorio.

## 🙏 Agradecimientos

- Expo team por el framework
- React Native community
- Todos los contribuidores de las librerías utilizadas

---

**¡Disfruta cocinando con Multi Kitchen Timer! 🍳⏲️**
