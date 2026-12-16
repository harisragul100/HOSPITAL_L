package com.example.His_backend.appointment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalTime;
import java.util.List;

import org.junit.jupiter.api.Test;

class SlotCalculatorTest {

    @Test
    void cutsWorkingHoursIntoSlots() {
        List<LocalTime> slots = SlotCalculator.generateStartTimes(LocalTime.of(9, 0), LocalTime.of(11, 0), 30);
        assertEquals(List.of(LocalTime.of(9, 0), LocalTime.of(9, 30), LocalTime.of(10, 0), LocalTime.of(10, 30)), slots);
    }

    @Test
    void dropsASlotThatDoesNotFitBeforeTheEnd() {
        List<LocalTime> slots = SlotCalculator.generateStartTimes(LocalTime.of(9, 0), LocalTime.of(10, 20), 30);
        assertEquals(List.of(LocalTime.of(9, 0), LocalTime.of(9, 30)), slots);
    }

    @Test
    void returnsNothingForInvalidInput() {
        assertTrue(SlotCalculator.generateStartTimes(LocalTime.of(11, 0), LocalTime.of(9, 0), 30).isEmpty());
        assertTrue(SlotCalculator.generateStartTimes(LocalTime.of(9, 0), LocalTime.of(11, 0), 0).isEmpty());
    }
}
