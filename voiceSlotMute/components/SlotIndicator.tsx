/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { classes } from "@utils/misc";
import { User } from "@vencord/discord-types";
import { MediaEngineStore, SelectedChannelStore, SortedVoiceStateStore, Tooltip, useStateFromStores } from "@webpack/common";

import { MutedIconType, settings } from "../settings";
import { getSlotForUser } from "../utils";

function MutedIcon({ type }: { type: MutedIconType; }) {
    switch (type) {
        case "mic-off":
            return (
                <svg className="vc-voice-slot-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="2" y1="2" x2="22" y2="22" />
                    <path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2" />
                    <path d="M5 10v2a7 7 0 0 0 12 5" />
                    <path d="M15 9.34V5a3 3 0 0 0-5.68-1.33" />
                    <path d="M9 9v3a3 3 0 0 0 5.12 2.12" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
            );
        case "volume-off":
            return (
                <svg className="vc-voice-slot-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="22" y1="9" x2="16" y2="15" />
                    <line x1="16" y1="9" x2="22" y2="15" />
                </svg>
            );
        case "slash":
            return (
                <svg className="vc-voice-slot-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                </svg>
            );
        case "dot":
            return <span className="vc-voice-slot-dot" aria-hidden="true" />;
        default:
            return null;
    }
}

export function SlotIndicator({ user }: { user?: User; }) {
    const { mutedIcon, showSlotNumbers } = settings.use(["mutedIcon", "showSlotNumbers"]);

    const { isMuted, slot } = useStateFromStores(
        [MediaEngineStore, SelectedChannelStore, SortedVoiceStateStore],
        () => {
            if (!user) return { isMuted: false, slot: null };
            return {
                isMuted: MediaEngineStore.isLocalMute(user.id),
                slot: getSlotForUser(user.id)
            };
        },
        [user?.id]
    );

    if (!user) return null;

    const showBadge = showSlotNumbers && slot !== null;
    const showIcon = isMuted && mutedIcon !== "none";
    if (!showBadge && !showIcon) return null;

    const tooltipText = isMuted
        ? (slot !== null ? `Locally Muted (Slot ${slot})` : "Locally Muted")
        : `Voice Slot ${slot}`;

    return (
        <Tooltip text={tooltipText}>
            {({ onMouseEnter, onMouseLeave }) => (
                <span
                    className="vc-voice-slot-indicator"
                    onMouseEnter={onMouseEnter}
                    onMouseLeave={onMouseLeave}
                >
                    {showBadge && (
                        <span className={classes("vc-voice-slot-badge", isMuted && "vc-voice-slot-badge-muted")}>
                            {slot}
                        </span>
                    )}
                    {showIcon && <MutedIcon type={mutedIcon as MutedIconType} />}
                </span>
            )}
        </Tooltip>
    );
}
