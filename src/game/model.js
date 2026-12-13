import { reactive, ref } from 'vue';
import { feedback } from '../scene/feedbackBus';
import {
    BASE_HEIGHT,
    BASE_WIDTH,
    FLOOR_HEIGHT,
    FLOOR_WIDTH,
    HOVER_GAP,
    WORLD_WIDTH
} from '../scene/config';

export function createGameModel() {
    const floors = reactive([]);
    const activeFloor = ref(null);
    const bestHeight = ref(0);
    const bestScore = ref(0);
    let direction = 1;
    const speed = 180;
    let falling = false;
    let fallSpeed = 0;
    const gravity = 1800;


    function getTowerTop() {
        const placedFloorsHeight = floors.reduce(
            (total, floor) => total + floor.height,
            0
        )
        return BASE_HEIGHT + placedFloorsHeight;
    }

    function createFloor() {
        return {
            x: 0,
            y: getTowerTop() + HOVER_GAP,
            width: FLOOR_WIDTH,
            height: FLOOR_HEIGHT
        }
    }

    function reset() {
        floors.splice(0);
        direction = 1;
        falling = false;
        fallSpeed = 0;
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
            feedback.miss(placedFloor);

            falling = false;
            fallSpeed = 0;
            direction = 1;
            activeFloor.value = createFloor();
            
            return { outcome: 'missed' };
        }

        floors.push(placedFloor);
        feedback.land(placedFloor);

        falling = false;
        fallSpeed = 0;
        direction = 1;
        activeFloor.value = createFloor();

        return { outcome: 'landed' };
    }
    
    function update(dt) {
        const floor = activeFloor.value;

        if (!floor) return null;
        if (falling) {
            fallSpeed += gravity * dt;
            floor.y -= fallSpeed * dt;

            if (floor.y <= getTowerTop()){
                return placeFloor();
            }

            return null;
        }

        floor.x += direction * speed * dt;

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

    return {
        floors,
        activeFloor,
        bestHeight,
        bestScore,
        reset, 
        update,
        drop
    }
}