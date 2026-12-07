# VoiceSlotMute for Equicord

Locally mute or unmute people in your current Discord voice channel using global keybinds (`Ctrl+Alt+1`–`9` by default) based on their position in the voice list.

## Features

- **Global Keybinds (`1`–`9`)**: Mute/unmute voice participants without alt-tabbing out of games.
- **Dedicated Keybinds Modal**: Click **Configure Keybinds** in plugin settings to record, clear, or reset keybinds directly.
- **In-App & Overlay Indicators**: Displays optional `[1]`–`[9]` slot badges and a customizable mute icon (`Muted Microphone`, `Muted Speaker`, `Slash Circle`, `Red Dot`, or `None`) next to locally muted users.
- **Audio & Notification Feedback**: Toggleable mute/unmute sound effect with volume control, focused toasts, and optional unfocused notifications.

## Quick Install / Patcher (Windows PowerShell)

Run this one-liner in PowerShell to download `VoiceSlotMute` into `src/userplugins/voiceSlotMute`, build Equicord, and inject it into Discord:

```powershell
irm https://raw.githubusercontent.com/lucasvhol/equicord-voice-slot-mute/main/install.ps1 | iex
```

Or clone and run locally (with optional `-EquicordPath` or `-SkipInject`):

```powershell
git clone https://github.com/lucasvhol/equicord-voice-slot-mute.git
cd equicord-voice-slot-mute
.\install.ps1
```

Afterwards, restart Discord and enable **VoiceSlotMute** under **User Settings → Equicord Plugins**.
