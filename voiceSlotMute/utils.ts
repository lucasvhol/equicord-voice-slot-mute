/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Channel, KeyCombo, SortedVoiceStateEntry } from "@vencord/discord-types";
import { findByCodeLazy } from "@webpack";
import { ChannelStore, FluxDispatcher, KeybindsStore, SelectedChannelStore, SortedVoiceStateStore, UserStore } from "@webpack/common";

export const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const MODIFIER_KEYS = {
    CTRL: 162,
    ALT: 164,
    SHIFT: 160,
    META: 91
} as const;

export const toCombo: (shortcut: string) => KeyCombo[] = findByCodeLazy('replace(/numpad plus/i,"")');

export function slotAction(slot: number): string {
    return `VOICE_SLOT_MUTE_${slot}`;
}

const KEY_NAMES: Record<number, string> = {
    162: "Ctrl",
    163: "R-Ctrl",
    164: "Alt",
    165: "R-Alt",
    160: "Shift",
    161: "R-Shift",
    91: "Win",
    32: "Space",
    13: "Enter",
    9: "Tab",
    27: "Esc",
    8: "Backspace",
    46: "Delete"
};

function keyName(code: number): string {
    if (KEY_NAMES[code]) return KEY_NAMES[code];
    if ((code >= 48 && code <= 57) || (code >= 65 && code <= 90)) return String.fromCharCode(code);
    if (code >= 96 && code <= 105) return `Num ${code - 96}`;
    if (code >= 112 && code <= 135) return `F${code - 111}`;
    return `Key ${code}`;
}

export function formatShortcut(shortcut?: KeyCombo[]): string {
    if (!shortcut?.length) return "Unbound";
    return shortcut.map(combo => keyName(combo[1])).join("+");
}

export function getVoiceSlotEntries(channel: Channel): SortedVoiceStateEntry[] {
    const myId = UserStore.getCurrentUser()?.id;
    const states = SortedVoiceStateStore.getVoiceStatesForChannel(channel);
    if (!states?.length) return [];
    return states.filter(e => !e._isPlaceholder && e.user?.id && e.user.id !== myId);
}

export function getSlotForUser(userId: string): number | null {
    const channelId = SelectedChannelStore.getVoiceChannelId();
    if (!channelId) return null;
    const channel = ChannelStore.getChannel(channelId);
    if (!channel) return null;

    const entries = getVoiceSlotEntries(channel);
    const index = entries.findIndex(e => e.user.id === userId);
    if (index === -1 || index >= SLOTS.length) return null;
    return index + 1;
}

export function setSlotShortcut(slot: number, shortcut: KeyCombo[]): void {
    const action = slotAction(slot);
    const existing = KeybindsStore.getKeybindForAction(action);
    if (existing) {
        FluxDispatcher.dispatch({
            type: "KEYBINDS_SET_KEYBIND",
            keybind: { ...existing, shortcut, enabled: true }
        });
        return;
    }

    FluxDispatcher.dispatch({
        type: "KEYBINDS_ADD_KEYBIND",
        keybind: { action, shortcut, enabled: true, managed: false, params: {} }
    });
}

export function clearSlotShortcut(id: string): void {
    FluxDispatcher.dispatch({ type: "KEYBINDS_DELETE_KEYBIND", id });
}

export function seedDefaultKeybinds(resetExisting = false): void {
    for (const slot of SLOTS) {
        const action = slotAction(slot);
        const shortcut = toCombo(`ctrl+alt+${slot}`);
        if (!shortcut?.length) continue;

        const existing = KeybindsStore.getKeybindForAction(action);
        if (existing) {
            if (!resetExisting) continue;
            FluxDispatcher.dispatch({
                type: "KEYBINDS_SET_KEYBIND",
                keybind: { ...existing, shortcut, enabled: true }
            });
            continue;
        }

        if (!resetExisting && KeybindsStore.hasExactKeybind(shortcut)) continue;
        FluxDispatcher.dispatch({
            type: "KEYBINDS_ADD_KEYBIND",
            keybind: { action, shortcut, enabled: true, managed: false, params: {} }
        });
    }
}
