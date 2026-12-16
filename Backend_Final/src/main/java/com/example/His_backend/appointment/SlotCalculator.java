package com.example.His_backend.appointment;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

/** Pure helper (no Spring, easy to unit test) that cuts a working block into slot start times. */
public final class SlotCalculator {

    private SlotCalculator() {
    }

    /**
     * 09:00-11:00 with 30 minute slots gives 09:00, 09:30, 10:00, 10:30.
     * A slot is only included if it fits completely before the end time.
     */
    public static List<LocalTime> generateStartTimes(LocalTime start, LocalTime end, int slotMinutes) {
        List<LocalTime> result = new ArrayList<>();
        if (slotMinutes <= 0 || !end.isAfter(start)) {
            return result;
        }
        int from = start.toSecondOfDay() / 60;
        int to = end.toSecondOfDay() / 60;
        for (int minute = from; minute + slotMinutes <= to; minute += slotMinutes) {
            result.add(LocalTime.ofSecondOfDay(minute * 60L));
        }
        return result;
    }
}
