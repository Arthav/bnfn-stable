import { memo, type CSSProperties, type ReactNode, type RefObject } from "react";
import styles from "./SmallWorksGallery.module.css";

const BAY_LENGTH = 840;
const FIRST_EXHIBIT_DEPTH = 440;
const ENTRY_EXTENSION = BAY_LENGTH / 2;
const FIRST_NEW_ROOM = 4;
const BAYS_BEHIND_CAMERA = 4;
const MOBILE_BAYS_BEHIND = 2;
const MOBILE_BAYS_AHEAD = 3;
// A small overlap closes antialiasing seams between adjacent mobile deck planes.
const MOBILE_DECK_OVERLAP = 2;
const STANDARD_EDGE = { center: 0, halfWidth: 570 };

type HallEdge = typeof STANDARD_EDGE;
type HallRoom = {
    room: "lightwell" | "vault";
    exit: HallEdge;
    cameraX: number;
    look: number;
    exhibitX: number;
    exhibitTurn: number;
    display: "pier" | "island" | "end";
    portal?: boolean;
};

const ROOMS: HallRoom[] = [
    { room: "lightwell", exit: { center: 190, halfWidth: 730 }, cameraX: 35, look: 0.76, exhibitX: 385, exhibitTurn: -38, display: "pier", portal: true },
    { room: "lightwell", exit: { center: 365, halfWidth: 830 }, cameraX: 180, look: 0, exhibitX: 180, exhibitTurn: 0, display: "island" },
    { room: "lightwell", exit: { center: 335, halfWidth: 725 }, cameraX: 365, look: 0.63, exhibitX: 615, exhibitTurn: -37, display: "pier" },
    { room: "vault", exit: { center: 140, halfWidth: 620 }, cameraX: 330, look: -0.88, exhibitX: -50, exhibitTurn: 36, display: "pier", portal: true },
    { room: "vault", exit: { center: -120, halfWidth: 575 }, cameraX: 150, look: 0.53, exhibitX: 350, exhibitTurn: -24, display: "pier" },
    { room: "vault", exit: { center: -120, halfWidth: 575 }, cameraX: -120, look: 0, exhibitX: -120, exhibitTurn: 0, display: "end" },
];

const ROOM_DECKS = [
    { room: "gallery", first: -1, last: FIRST_NEW_ROOM - 1 },
    { room: "lightwell", first: 4, last: 6 },
    { room: "vault", first: 7, last: 9 },
] as const;

const PLANTERS: Partial<Record<number, readonly { x: number; z: number; size: number }[]>> = {
    0: [{ x: 531, z: 66, size: 134 }],
    2: [{ x: -507, z: 38, size: 156 }],
    5: [{ x: -365, z: 58, size: 194 }, { x: 752, z: 95, size: 180 }],
    7: [{ x: 625, z: 15, size: 164 }],
    9: [{ x: -566, z: 72, size: 169 }, { x: 326, z: 74, size: 169 }],
};

function roomAt(index: number): HallRoom | undefined {
    return ROOMS[index - FIRST_NEW_ROOM];
}

function cameraPose(index: number) {
    return roomAt(index) ?? { cameraX: 0, look: index % 2 === 0 ? 1 : -1 };
}

export function positionHall(camera: HTMLDivElement, bays: HTMLElement[], panels: HTMLElement[], stop: number, previous: number) {
    const lower = Math.floor(stop);
    const from = cameraPose(lower);
    const to = cameraPose(Math.ceil(stop));
    const blend = (1 - Math.cos((stop - lower) * Math.PI)) / 2;
    const cameraX = from.cameraX + (to.cameraX - from.cameraX) * blend;
    const look = from.look + (to.look - from.look) * blend;

    camera.style.transform = `rotateY(calc(${look} * var(--turn))) translate3d(${-cameraX}px, 0, ${stop * BAY_LENGTH}px)`;

    // Fade each departing exhibit and its artwork as one surface.
    const firstChangedPanel = Math.max(0, Math.floor(Math.min(stop, previous)));
    const lastChangedPanel = Math.min(panels.length - 1, Math.floor(Math.max(stop, previous)));
    for (let index = firstChangedPanel; index <= lastChangedPanel; index++) {
        const panel = panels[index];
        const freestanding = panel.dataset.display === "pier" || panel.dataset.display === "island";
        const fadeEnd = freestanding ? 0.54 : 0.94;
        const fadeLength = freestanding ? 0.15 : 0.17;
        const opacity = Math.max(0, Math.min(1, (index + fadeEnd - stop) / fadeLength));
        const value = opacity === 1 ? "" : String(opacity);
        if (panel.style.opacity !== value) panel.style.opacity = value;
    }

    // The array starts with the entry bay. Four bays of clearance puts the
    // whole bay behind the viewer even at the largest perspective and turn.
    const hiddenBays = Math.max(0, lower + 2 - BAYS_BEHIND_CAMERA);
    const previouslyHiddenBays = Math.max(0, Math.floor(previous) + 2 - BAYS_BEHIND_CAMERA);
    for (let index = Math.min(hiddenBays, previouslyHiddenBays); index < Math.max(hiddenBays, previouslyHiddenBays); index++) {
        bays[index].toggleAttribute("data-behind-camera", index < hiddenBays);
    }
}

function Architecture() {
    return (
        <>
            <div className={`${styles.wall} ${styles.wallLeft}`} />
            <div className={`${styles.wall} ${styles.wallRight}`} />
        </>
    );
}

function Threshold({ edge, gallery = false }: { edge: HallEdge; gallery?: boolean }) {
    return (
        <div
            className={styles.portal}
            data-hall-decor="arch"
            data-gallery-arch={gallery || undefined}
            style={{ "--portal-x": `${edge.center}px`, "--portal-width": `${edge.halfWidth * 2}px` } as CSSProperties}
        />
    );
}

function roomWallStyle(near: number, far: number, leftSide: boolean): CSSProperties {
    const turn = Math.atan2(BAY_LENGTH, far - near) * 180 / Math.PI;
    // Keep the inline styles stable across the server and browser's math implementations.
    return {
        "--wall-span": `${Math.hypot(BAY_LENGTH, far - near).toFixed(3)}px`,
        "--wall-x": `${(near + far) / 2}px`,
        "--wall-turn": `${(leftSide ? turn : turn - 180).toFixed(3)}deg`,
    } as CSSProperties;
}

function RoomArchitecture({ entrance, room }: { entrance: HallEdge; room: HallRoom }) {
    const nearLeft = entrance.center - entrance.halfWidth;
    const nearRight = entrance.center + entrance.halfWidth;
    const farLeft = room.exit.center - room.exit.halfWidth;
    const farRight = room.exit.center + room.exit.halfWidth;
    return (
        <>
            <div className={`${styles.wall} ${styles.roomWall}`} data-facing="left" style={roomWallStyle(nearLeft, farLeft, true)} />
            <div className={`${styles.wall} ${styles.roomWall}`} data-facing="right" style={roomWallStyle(nearRight, farRight, false)} />
            {room.portal && <Threshold edge={entrance} />}
        </>
    );
}

function deckStyle(room: HallRoom["room"] | "gallery", first: number, last: number, overlap = 0): CSSProperties {
    const entrance = roomAt(first - 1)?.exit ?? STANDARD_EDGE;
    const edges = room === "gallery"
        ? [STANDARD_EDGE]
        : [entrance, ...ROOMS.slice(first - FIRST_NEW_ROOM, last - FIRST_NEW_ROOM + 1).map((bay) => bay.exit)];
    const left = Math.min(...edges.map(({ center, halfWidth }) => center - halfWidth)) - 20;
    const right = Math.max(...edges.map(({ center, halfWidth }) => center + halfWidth)) + 20;
    const entryExtension = first === -1 ? ENTRY_EXTENSION : 0;
    return {
        "--bay-z": `${-FIRST_EXHIBIT_DEPTH - ((first + last) / 2) * BAY_LENGTH + entryExtension / 2}px`,
        "--room-left": `${left}px`,
        "--room-width": `${right - left}px`,
        "--room-depth": `${(last - first + 1) * BAY_LENGTH + entryExtension + overlap}px`,
    } as CSSProperties;
}

function DeckSurfaces() {
    return (
        <>
            <div className={`${styles.floor} ${styles.roomFloor}`} />
            <div className={`${styles.ceiling} ${styles.roomCeiling}`} />
        </>
    );
}

export default memo(function SmallWorksHall({
    exhibits,
    cameraRef,
    lightweight,
    activeIndex,
}: {
    exhibits: readonly { id: string; artwork: ReactNode }[];
    cameraRef: RefObject<HTMLDivElement>;
    lightweight: boolean;
    activeIndex: number;
}) {
    const finalRoom = roomAt(exhibits.length - 1);
    const hasEndDisplay = finalRoom?.display === "end";
    const firstVisibleBay = activeIndex - MOBILE_BAYS_BEHIND;
    const lastVisibleBay = activeIndex + MOBILE_BAYS_AHEAD;

    return (
        <div data-gallery-stage className={styles.hall} aria-hidden="true">
            <div data-gallery-camera ref={cameraRef} className={styles.camera}>
                <div
                    data-gallery-bay
                    data-outside-view={(lightweight && firstVisibleBay > -1) || undefined}
                    data-room={lightweight ? "gallery" : undefined}
                    className={styles.bay}
                    style={{
                        "--bay-z": `${BAY_LENGTH - FIRST_EXHIBIT_DEPTH + ENTRY_EXTENSION / 2}px`,
                        "--entry-extension": `${ENTRY_EXTENSION}px`,
                        ...(lightweight ? deckStyle("gallery", -1, -1, MOBILE_DECK_OVERLAP) : undefined),
                    } as CSSProperties}
                >
                    <Architecture />
                    {lightweight && <DeckSurfaces />}
                </div>
                {!lightweight && ROOM_DECKS.filter(({ first }) => first < exhibits.length).map(({ room, first, last }) => (
                    <div key={room} data-room={room} className={styles.bay} style={deckStyle(room, first, Math.min(last, exhibits.length - 1))}>
                        <DeckSurfaces />
                    </div>
                ))}
                {exhibits.map(({ id, artwork }, index) => {
                    const room = roomAt(index);
                    const entrance = roomAt(index - 1)?.exit ?? STANDARD_EDGE;
                    const outsideView = lightweight && (index < firstVisibleBay || index > lastVisibleBay);

                    return (
                        <div
                            key={id}
                            className={styles.bay}
                            data-gallery-bay
                            data-outside-view={outsideView || undefined}
                            data-current={index === 0}
                            data-side={index % 2 === 0 ? "right" : "left"}
                            data-room={room?.room ?? (lightweight ? "gallery" : undefined)}
                            style={{
                                "--bay-z": `${-FIRST_EXHIBIT_DEPTH - index * BAY_LENGTH}px`,
                                ...(lightweight ? deckStyle(room?.room ?? "gallery", index, index, MOBILE_DECK_OVERLAP) : undefined),
                            } as CSSProperties}
                        >
                            {room ? <RoomArchitecture entrance={entrance} room={room} /> : <Architecture />}
                            {lightweight && <DeckSurfaces />}
                            {(index === 1 || index === 3) && <Threshold edge={STANDARD_EDGE} gallery />}
                            {!lightweight && PLANTERS[index]?.map(({ x, z, size }) => (
                                <div
                                    key={x}
                                    className={styles.planter}
                                    data-hall-decor="planter"
                                    data-mirrored={x > 0 || undefined}
                                    style={{ "--plant-x": `${x}px`, "--plant-z": `${z}px`, "--plant-size": `${size}px` } as CSSProperties}
                                />
                            ))}
                            <div
                                className={styles.exhibit}
                                data-gallery-panel
                                data-display={room?.display}
                                style={room ? {
                                    "--exhibit-x": `${room.exhibitX}px`,
                                    "--exhibit-turn": `${room.exhibitTurn}deg`,
                                } as CSSProperties : undefined}
                            >
                                <div data-gallery-exhibit={id} className={styles.frame}>
                                    <div className={styles.artwork}>{artwork}</div>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div
                    className={hasEndDisplay ? `${styles.backWall} ${styles.closingWall}` : styles.backWall}
                    style={{
                        "--bay-z": `${-FIRST_EXHIBIT_DEPTH - (exhibits.length - (hasEndDisplay ? 1 : 0.5)) * BAY_LENGTH - (hasEndDisplay ? 2 : 0)}px`,
                        "--end-x": `${hasEndDisplay ? finalRoom.exhibitX : 0}px`,
                    } as CSSProperties}
                />
            </div>
            <div className={styles.hallShade} />
        </div>
    );
});
