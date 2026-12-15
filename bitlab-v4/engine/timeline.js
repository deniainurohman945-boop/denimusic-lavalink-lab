/** Past this point in a track, back restarts it instead of going to the previous one (QueueSections.kt). */
export const BACK_RESTARTS_AFTER_SEC = 10;
let counter = 0;
const newEntryId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
export function asEntry(track, tier, source, entryId) {
    return { entryId: entryId ?? newEntryId(), track, tier, source };
}
function upcomingUserQueue(timeline, currentIndex) {
    if (currentIndex < 0 || currentIndex >= timeline.length)
        return [];
    return timeline.slice(currentIndex + 1).filter((e) => e.tier === 'user');
}
/**
 * Starting an album, playlist or artist: [preceding context] + [selected] +
 * [the user's upcoming queue, kept] + [following context]. Playback starts at
 * the selected track; the preceding ones stay behind it, for Back and for
 * repeat-all to come round to.
 */
export function buildContextQueue(current, currentIndex, tracks, selectedIndex, source) {
    if (!tracks.length)
        return { timeline: [], startIndex: 0 };
    const kept = upcomingUserQueue(current, currentIndex);
    const entries = tracks.map((t) => asEntry(t, 'context', source));
    const at = Math.min(Math.max(selectedIndex, 0), entries.length - 1);
    return {
        timeline: [...entries.slice(0, at), entries[at], ...kept, ...entries.slice(at + 1)],
        startIndex: at,
    };
}
/** A one-off song (Search, Home, Explore): [the song] + [the user's upcoming queue, kept]. */
export function buildOneOffQueue(current, currentIndex, track, source) {
    return [asEntry(track, 'context', source), ...upcomingUserQueue(current, currentIndex)];
}
/**
 * Where hand-queued tracks go: "Play Next" at the head of the user queue
 * (straight after the current track), "Add to Queue" at its tail, ahead of
 * the context and AutoPlay.
 */
export function userQueueInsertionIndex(timeline, currentIndex, isNext) {
    if (!timeline.length)
        return 0;
    const start = Math.min(Math.max(currentIndex + 1, 0), timeline.length);
    if (isNext)
        return start;
    for (let i = start; i < timeline.length; i++)
        if (timeline[i].tier !== 'user')
            return i;
    return timeline.length;
}
const range = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
/**
 * Tapping a row in Up Next (QueueTimeline.computeJumpOrder):
 * 1. Back, or the same track: a pure seek.
 * 2. A context track: a pure seek, unless hand-queued tracks were skipped
 *    over; then those are pinned right after the target instead of lost.
 * 3. A hand-queued track: the hand-queued tracks bypassed are dropped.
 * 4. An AutoPlay track: it becomes the context (a station pivot); the user's
 *    queue is kept behind it; the old context and the bypassed AutoPlay go.
 */
export function computeJumpOrder(tiers, currentIndex, targetIndex) {
    const n = tiers.length;
    if (currentIndex < 0 || currentIndex >= n || targetIndex < 0 || targetIndex >= n)
        return null;
    const identity = range(0, n);
    if (targetIndex <= currentIndex)
        return { isPureSeek: true, order: identity, newIndex: targetIndex, promoteTarget: false };
    const where = (from, tier) => range(from, n).filter((i) => tiers[i] === tier);
    const between = (tier) => range(currentIndex + 1, targetIndex).filter((i) => tiers[i] === tier);
    const history = range(0, currentIndex + 1);
    switch (tiers[targetIndex]) {
        case 'context': {
            const crossedUser = between('user');
            if (!crossedUser.length)
                return { isPureSeek: true, order: identity, newIndex: targetIndex, promoteTarget: false };
            const bypassedContext = between('context');
            const after = targetIndex + 1;
            const order = [
                ...history,
                ...bypassedContext,
                targetIndex,
                ...crossedUser,
                ...where(after, 'user'),
                ...where(after, 'context'),
                ...where(after, 'autoplay'),
            ];
            return { isPureSeek: false, order, newIndex: history.length + bypassedContext.length, promoteTarget: false };
        }
        case 'user': {
            const order = [
                ...history,
                targetIndex,
                ...where(targetIndex + 1, 'user'),
                ...where(currentIndex + 1, 'context'),
                ...where(currentIndex + 1, 'autoplay'),
            ];
            return { isPureSeek: false, order, newIndex: history.length, promoteTarget: false };
        }
        case 'autoplay': {
            const order = [...history, targetIndex, ...where(currentIndex + 1, 'user'), ...where(targetIndex + 1, 'autoplay')];
            return { isPureSeek: false, order, newIndex: history.length, promoteTarget: true };
        }
        default:
            return null;
    }
}
/** Applies a jump plan; returns the new timeline and the index to play. */
export function applyJump(timeline, currentIndex, targetIndex) {
    const plan = computeJumpOrder(timeline.map((e) => e.tier), currentIndex, targetIndex);
    if (!plan)
        return null;
    if (plan.isPureSeek)
        return { timeline: [...timeline], index: plan.newIndex };
    const target = timeline[targetIndex];
    return {
        timeline: plan.order.map((i) => {
            const entry = timeline[i];
            if (i !== targetIndex || !plan.promoteTarget)
                return entry;
            return {
                ...entry,
                tier: 'context',
                source: { title: target.source?.title || target.track.title, type: target.source?.type ?? 'queue', id: target.source?.id ?? null },
            };
        }),
        index: plan.newIndex,
    };
}
/** The upcoming hand-queued rows: what "Clear" removes. Context and AutoPlay stay. */
export function upcomingUserQueueIndices(tiers, currentIndex) {
    return range(Math.max(currentIndex + 1, 0), tiers.length).filter((i) => tiers[i] === 'user');
}
/**
 * Played hand-queued rows, to prune once playback is back in the context, so
 * repeat-all cycles only the context. Empty while a hand-queued track (or
 * AutoPlay) is playing.
 */
export function playedUserQueueIndices(tiers, currentIndex) {
    if (currentIndex <= 0 || currentIndex >= tiers.length || tiers[currentIndex] !== 'context')
        return [];
    return range(0, currentIndex).filter((i) => tiers[i] === 'user');
}
export function shuffled(items, random = Math.random) {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}
/** Never an unchanged order when two or more can move: an identity shuffle reads as the tap being ignored. */
export function avoidIdentityShuffle(original, shuffledOrder) {
    if (original.length <= 1 || shuffledOrder.some((v, i) => v !== original[i]))
        return shuffledOrder;
    return [...shuffledOrder.slice(1), shuffledOrder[0]];
}
/**
 * A queue started with shuffle on: the picked track leads, the user's queue
 * stays in order behind it, the context and AutoPlay are each shuffled.
 */
export function shuffledStartingOrder(entries, startIndex, random) {
    if (!entries.length)
        return [];
    const at = Math.min(Math.max(startIndex, 0), entries.length - 1);
    const rest = entries.filter((_, i) => i !== at);
    return [
        entries[at],
        ...rest.filter((e) => e.tier === 'user'),
        ...shuffled(rest.filter((e) => e.tier === 'context'), random),
        ...shuffled(rest.filter((e) => e.tier === 'autoplay'), random),
    ];
}
/** Shuffle applied to what is still to come, as a permutation of [upcoming]: the user queue never moves. */
export function shuffledUpcomingOrder(upcoming, random) {
    const of = (tier) => range(0, upcoming.length).filter((i) => upcoming[i] === tier);
    const context = of('context');
    const autoplay = of('autoplay');
    return [
        ...of('user'),
        ...avoidIdentityShuffle(context, shuffled(context, random)),
        ...avoidIdentityShuffle(autoplay, shuffled(autoplay, random)),
    ];
}
/** Puts restored upcoming rows back in their sections (user, context, AutoPlay), keeping their order within each. */
export function sectionedOrder(restored, upcoming) {
    return ['user', 'context', 'autoplay'].flatMap((tier) => restored.filter((i) => upcoming[i] === tier));
}
/**
 * Where AutoPlay's section begins, and so where a hand-queued track belongs:
 * the first AutoPlay track still to come (QueueSections.autoplaySectionStart).
 * The Up Next panel draws its AutoPlay heading at this index.
 */
export function autoplaySectionStart(tiers, currentIndex) {
    const after = Math.min(Math.max(currentIndex + 1, 0), tiers.length);
    for (let i = after; i < tiers.length; i++)
        if (tiers[i] === 'autoplay')
            return i;
    return tiers.length;
}
