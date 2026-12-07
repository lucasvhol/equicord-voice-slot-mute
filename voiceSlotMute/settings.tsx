/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { Button } from "@components/Button";
import { Margins } from "@components/margins";
import { Paragraph } from "@components/Paragraph";
import { OptionType } from "@utils/types";
import { KeybindsStore, showToast, useStateFromStores } from "@webpack/common";

import { openKeybindsModal } from "./components/KeybindsModal";
import { formatShortcut, seedDefaultKeybinds, slotAction, SLOTS } from "./utils";

export type MutedIconType = "mic-off" | "volume-off" | "slash" | "dot" | "none";

function KeybindsOverview() {
    const shortcuts = useStateFromStores([KeybindsStore], () =>
        SLOTS.map(slot => {
            const kb = KeybindsStore.getKeybindForAction(slotAction(slot));
            return {
                slot,
                enabled: kb?.enabled ?? false,
                label: formatShortcut(kb?.shortcut)
            };
        })
    );

    return (
        <>
            <Paragraph className={Margins.bottom8}>
                Slot 1 is the first person in your voice channel list, not counting you. Keybinds are managed globally in Discord&apos;s Keybinds settings so they work while games are focused.
            </Paragraph>
            <div className="vc-voice-slot-overview">
                {shortcuts.map(({ slot, enabled, label }) => (
                    <div key={slot} className="vc-voice-slot-overview-item">
                        <span className="vc-voice-slot-overview-label">Slot {slot}</span>
                        <span className="vc-voice-slot-overview-key">
                            {enabled ? label : "Disabled"}
                        </span>
                    </div>
                ))}
            </div>
            <div className="vc-voice-slot-actions">
                <Button onClick={openKeybindsModal}>
                    Configure Keybinds
                </Button>
                <Button
                    variant="secondary"
                    onClick={() => {
                        seedDefaultKeybinds(true);
                        showToast({ text: "Reset VoiceSlotMute keybinds to Ctrl+Alt+1–9" });
                    }}
                >
                    Reset Defaults
                </Button>
            </div>
        </>
    );
}

export const settings = definePluginSettings({
    keybinds: {
        type: OptionType.COMPONENT,
        component: KeybindsOverview
    },
    mutedIcon: {
        type: OptionType.SELECT,
        description: "Icon shown next to a person's name when locally muted.",
        options: [
            { label: "Muted Microphone", value: "mic-off", default: true },
            { label: "Muted Speaker", value: "volume-off" },
            { label: "Slash Circle", value: "slash" },
            { label: "Red Dot", value: "dot" },
            { label: "None", value: "none" }
        ]
    },
    showSlotNumbers: {
        type: OptionType.BOOLEAN,
        description: "Show [1]–[9] slot badges next to users in your current voice channel.",
        default: true
    },
    playSound: {
        type: OptionType.BOOLEAN,
        description: "Play a mute/unmute sound effect when toggling a slot.",
        default: true
    },
    soundVolume: {
        type: OptionType.SLIDER,
        description: "Volume of the mute/unmute sound effect.",
        default: 50,
        markers: [10, 25, 50, 75, 100],
        stickToMarkers: false
    },
    showToast: {
        type: OptionType.BOOLEAN,
        description: "Show an in-app toast when Discord is focused.",
        default: true
    },
    showUnfocusedNotification: {
        type: OptionType.BOOLEAN,
        description: "Show a notification when Discord is unfocused (e.g. while in-game).",
        default: false
    }
}, {
    soundVolume: {
        disabled() {
            return !this.store.playSound;
        }
    }
}).withPrivateSettings<{ seededDefaults?: boolean; }>();
