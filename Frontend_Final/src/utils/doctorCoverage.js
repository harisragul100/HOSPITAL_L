import { DOCTOR_STATUS } from "./constants";

const same = (a, b) => (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();

/* Hospital cover for today.
   - Every doctor is "Present" unless they are on leave (admin marks leave).
   - A substitute for an on-leave doctor is a PRESENT doctor of the same speciality
     who has consultation hours today. */
export function doctorCoverage(doctors) {
  const present = doctors.filter((d) => d.status === DOCTOR_STATUS.PRESENT);
  const onLeave = doctors.filter((d) => d.status === DOCTOR_STATUS.ON_LEAVE);
  const onDuty = present.filter((d) => d.workingToday);

  const leaveRows = onLeave.map((doctor) => ({
    id: doctor.id,
    doctor,
    substitutes: onDuty.filter((p) => same(p.speciality, doctor.speciality)),
  }));

  const substituteIds = new Set(leaveRows.flatMap((r) => r.substitutes.map((s) => s.id)));

  return {
    total: doctors.length,
    present,
    onLeave,
    leaveRows,
    substituteCount: substituteIds.size,
  };
}
