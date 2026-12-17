import { reactive, ref } from 'vue';
import { StatsTracker } from './stats';
import { feedback } from '../scene/feedbackBus';
import {
    BASE_HEIGHT,
    BASE_WIDTH,
    FLOOR_HEIGHT,
    FLOOR_WIDTH,
    HOVER_GAP,
    WORLD_WIDTH
} from '../scene/config';
import { ScoreProgress, isPerfectPlacement } from './progress';

export function createGameModel() {
    const statsTracker = new StatsTracker();
    const stats = ref(statsTracker.getSummary());
    const progress = new ScoreProgress();
    const floors = reactive([]);
    const activeFloor = ref(null);
    const height = ref(0);
    const score = ref(0);
    const streak = ref(0);
    const milestone = ref(null);
    const bestHeight = ref(0);
    const bestScore = ref(0);

    let milestoneSeq = 0;
    let direction = 1;
    let falling = false;
    let fallSpeed = 0;
    const gravity = 1800;

    function syncProgress() {
        const snap = progress.getSnapshot();
        height.value = snap.height;
        score.value = snap.score;
        streak.value = snap.streak;
        bestHeight.value = snap.bestHeight;
        bestScore.value = snap.bestScore;
    }

    syncProgress();

    function getTowerTop() {
        const placedFloorsHeight = floors.reduce(
            (total, floor) => total + floor.height,
            0
        );
        return BASE_HEIGHT + placedFloorsHeight;
    }

    function createFloor(x = 0) {
        return {
            x,
            y: getTowerTop() + HOVER_GAP,
            width: FLOOR_WIDTH,
            height: FLOOR_HEIGHT
        };
    }

    function reset() {
        statsTracker.resetRound();
        floors.splice(0);
        direction = 1;
        falling = false;
        fallSpeed = 0;
        progress.reset();
        milestone.value = null;
        syncProgress();
        activeFloor.value = createFloor();
    }

    function getSupportFloor() {
        if (floors.length === 0) {
            return {
                x: (WORLD_WIDTH - BASE_WIDTH) / 2,
                width: BASE_WIDTH
            };
        }

        return floors[floors.length - 1];
    }

    function hasHorizontalOverlap(floor, support) {
        const floorRight = floor.x + floor.width;
        const supportRight = support.x + support.width;

        return floor.x < supportRight && floorRight > support.x;
    }

    function placeFloor() {
        const floor = activeFloor.value;
        const support = getSupportFloor();

        floor.y = getTowerTop();

        const placedFloor = { ...floor };

        if (!hasHorizontalOverlap(floor, support)) {
            progress.recordPlacement('missed');
            statsTracker.recordPlacement('missed');
            syncProgress();
            feedback.miss(placedFloor);

            falling = false;
            fallSpeed = 0;
            activeFloor.value = createFloor(floor.x);

            return { outcome: 'missed' };
        }

        const outcome = isPerfectPlacement(placedFloor, support) ? 'perfect' : 'landed';
        const step = progress.recordPlacement(outcome);
        statsTracker.recordPlacement(outcome);
        syncProgress();

        if (step.milestone !== null) {
            milestone.value = { id: ++milestoneSeq, floor: step.milestone };
        }

        floors.push(placedFloor);
        if (outcome === 'perfect') {
            feedback.perfect(placedFloor);
        } else {
            feedback.land(placedFloor);
        }

        falling = false;
        fallSpeed = 0;
        activeFloor.value = createFloor(floor.x);

        return { outcome };
    }

    function update(dt) {
        const floor = activeFloor.value;

        if (!floor) return null;
        if (falling) {
            fallSpeed += gravity * dt;
            floor.y -= fallSpeed * dt;

            if (floor.y <= getTowerTop()) {
                return placeFloor();
            }

            return null;
        }

        floor.x += direction * progress.speed * dt;

        const maxX = WORLD_WIDTH - floor.width;

        if (floor.x >= maxX) {
            floor.x = maxX;
            direction = -1;
        } else if (floor.x <= 0) {
            floor.x = 0;
            direction = 1;
        }

        return null;
    }

    function drop() {
        const floor = activeFloor.value;

        if (!floor || falling) return false;

        falling = true;
        fallSpeed = 0;
        feedback.drop({ ...floor });

        return true;
    }

    function finishRound() {
        const result = progress.finishRound();
        statsTracker.finishRound(result);
        stats.value = statsTracker.getSummary();
        syncProgress();
        return result;
    }

    function clearStats() {
        stats.value = statsTracker.clear();
    }
    
    return {
        floors,
        activeFloor,
        height,
        score,
        streak,
        milestone,
        bestHeight,
        bestScore,
        stats,
        clearStats,
        reset,
        update,
        drop,
        finishRound
    };
}