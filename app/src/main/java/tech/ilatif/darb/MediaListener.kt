package tech.ilatif.darb

import android.service.notification.NotificationListenerService

// Empty on purpose: being an enabled notification listener is what lets
// MediaSessionManager show us the now-playing title of other apps.
class MediaListener : NotificationListenerService()
