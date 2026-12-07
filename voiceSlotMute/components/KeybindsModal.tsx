/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Button } from "@components/Button";
import { KeyCombo } from "@vencord/discord-types";
import { KeybindsStore, Modal, openModal, showToast, useEffect, useState, useStateFromStores } from "@webpack/common";

import { clearSlotShortcut, formatShortcut, MODIFIER_KEYS, seedDefaultKeybinds, setSlotShortcut, slotAction, SLOTS } from "../utils";

interface KeybindsModalProps {
    transitionState: any;
    onClose: () => void;
}

function KeybindSlotRow({
    slot,
    isRecording,
    onStartRecord,
    onStopRecord
}: {
    slot: number;
    isRecording: boolean;
    onStartRecord: () => void;
    onStopRecord: () => void;
}) {
    const keybind = useStateFromStores([KeybindsStore], () => KeybindsStore.getKeybindForAction(slotAction(slot)));

    useEffect(() => {
        if (!isRecording) return;

        function onKeyDown(e: KeyboardEvent) {
            e.preventDefault();
            e.stopPropagation();

            if (["Control", "Alt", "Shift", "Meta"].includes(e.key)) return;

            if (e.key !== "Escape") {
                const shortcut: KeyCombo[] = [];
                if (e.ctrlKey) shortcut.push([0, MODIFIER_KEYS.CTRL, 1]);
                if (e.altKey) shortcut.push([0, MODIFIER_KEYS.ALT, 1]);
                if (e.shiftKey) shortcut.push([0, MODIFIER_KEYS.SHIFT, 1]);
                if (e.metaKey) shortcut.push([0, MODIFIER_KEYS.META, 1]);
                shortcut.push([0, e.keyCode, 1]);
                setSlotShortcut(slot, shortcut);
            }

            onStopRecord();
        }

        document.addEventListener("keydown", onKeyDown, true);
        return () => document.removeEventListener("keydown", onKeyDown, true);
    }, [isRecording, slot, onStopRecord]);

    const label = keybind?.shortcut.length
        ? (keybind.enabled ? formatShortcut(keybind.shortcut) : `${formatShortcut(keybind.shortcut)} (Disabled)`)
        : "Unbound";

    return (
        <div className="vc-voice-slot-modal-row">
            <span className="vc-voice-slot-modal-label">Slot {slot}</span>
            <div className="vc-voice-slot-modal-controls">
                <Button
                    className="vc-voice-slot-modal-record"
                    variant={isRecording ? "primary" : "secondary"}
                    size="small"
                    onClick={isRecording ? onStopRecord : onStartRecord}
                >
                    {isRecording ? "Press keys... (Esc to cancel)" : label}
                </Button>
                {keybind && (
                    <Button
                        variant="dangerPrimary"
                        size="small"
                        onClick={() => clearSlotShortcut(keybind.id)}
                    >
                        Clear
                    </Button>
                )}
            </div>
        </div>
    );
}

function KeybindsModal(props: KeybindsModalProps) {
    const [recordingSlot, setRecordingSlot] = useState<number | null>(null);

    return (
        <Modal
            {...props}
            title="VoiceSlotMute Keybinds"
            size="md"
            actions={[
                {
                    text: "Reset Defaults",
                    variant: "secondary",
                    onClick: () => {
                        setRecordingSlot(null);
                        seedDefaultKeybinds(true);
                        showToast({ text: "Reset VoiceSlotMute keybinds to Ctrl+Alt+1–9" });
                    }
                },
                {
                    text: "Done",
                    variant: "primary",
                    onClick: props.onClose
                }
            ]}
        >
            <div className="vc-voice-slot-modal-hint">
                Click a slot button and press your desired key combination. These keybinds are registered globally so they work while games are focused.
            </div>
            <div className="vc-voice-slot-modal-list">
                {SLOTS.map(slot => (
                    <KeybindSlotRow
                        key={slot}
                        slot={slot}
                        isRecording={recordingSlot === slot}
                        onStartRecord={() => setRecordingSlot(slot)}
                        onStopRecord={() => setRecordingSlot(null)}
                    />
                ))}
            </div>
        </Modal>
    );
}

export function openKeybindsModal(): void {
    openModal(props => <KeybindsModal {...props} />);
}
