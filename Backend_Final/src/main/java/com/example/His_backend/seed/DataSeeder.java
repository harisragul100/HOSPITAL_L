package com.example.His_backend.seed;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.example.His_backend.admin.AdminService;
import com.example.His_backend.admin.StaffProfile;
import com.example.His_backend.admin.StaffProfileRepository;
import com.example.His_backend.admin.StaffType;
import com.example.His_backend.admin.dto.CreateDoctorRequest;
import com.example.His_backend.admin.dto.CreateStaffRequest;
import com.example.His_backend.patient.Patient;
import com.example.His_backend.patient.PatientRepository;
import com.example.His_backend.user.Role;
import com.example.His_backend.user.User;
import com.example.His_backend.user.UserRepository;

/**
 * Runs at start-up. Creates the first admin (a MANAGER) when none exists, and - if
 * app.seed.demo-data=true - a few demo doctors, finance/pharmacy staff and a demo patient
 * so the app can be tried straight away. Turn demo data off for real use.
 */
@Component
@Order(2)
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final StaffProfileRepository staffProfileRepository;
    private final PatientRepository patientRepository;
    private final AdminService adminService;
    private final PasswordEncoder passwordEncoder;
    private final String adminName;
    private final String adminEmail;
    private final String adminPassword;
    private final boolean demoData;

    public DataSeeder(UserRepository userRepository,
                      StaffProfileRepository staffProfileRepository,
                      PatientRepository patientRepository,
                      AdminService adminService,
                      PasswordEncoder passwordEncoder,
                      @Value("${app.seed.admin-name}") String adminName,
                      @Value("${app.seed.admin-email}") String adminEmail,
                      @Value("${app.seed.admin-password}") String adminPassword,
                      @Value("${app.seed.demo-data:false}") boolean demoData) {
        this.userRepository = userRepository;
        this.staffProfileRepository = staffProfileRepository;
        this.patientRepository = patientRepository;
        this.adminService = adminService;
        this.passwordEncoder = passwordEncoder;
        this.adminName = adminName;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.demoData = demoData;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedManager();
        if (demoData) {
            seedDemoData();
        }
    }

    private void seedManager() {
        String email = adminEmail.trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            return;
        }
        User user = new User();
        user.setName(adminName);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(adminPassword));
        user.setRole(Role.ADMIN);
        user.setActive(true);
        userRepository.save(user);

        StaffProfile profile = new StaffProfile();
        profile.setUser(user);
        profile.setStaffType(StaffType.MANAGER);
        staffProfileRepository.save(profile);
        log.warn("Created first admin account {} - change its password before real use!", email);
    }

    private void seedDemoData() {
        createDoctorIfMissing("Dr. Priya Sharma", "dr.priya@his.local", "Cardiology", "MBBS, MD (Cardiology)", 800, 12);
        createDoctorIfMissing("Dr. Arun Kumar", "dr.arun@his.local", "General Medicine", "MBBS, MD", 500, 8);
        createDoctorIfMissing("Dr. Meena Iyer", "dr.meena@his.local", "Pediatrics", "MBBS, DCH", 600, 10);

        createStaffIfMissing("Finance Officer", "finance@his.local", StaffType.FINANCE);
        createStaffIfMissing("Pharmacy Officer", "pharmacy@his.local", StaffType.PHARMACY);

        if (!userRepository.existsByEmailIgnoreCase("patient@his.local")) {
            User user = new User();
            user.setName("Demo Patient");
            user.setEmail("patient@his.local");
            user.setPasswordHash(passwordEncoder.encode("Patient@123"));
            user.setRole(Role.PATIENT);
            user.setActive(true);
            userRepository.save(user);

            Patient patient = new Patient();
            patient.setUser(user);
            patient.setPhone("9876543210");
            patient.setAge(28);
            patient.setAddress("12 Lake View Road, Chennai");
            patient.setGender("Male");
            patientRepository.save(patient);
        }
        log.warn("Demo data enabled (app.seed.demo-data=true): demo doctors/staff/patient exist with known passwords.");
    }

    private void createDoctorIfMissing(String name, String email, String specialization, String qualification,
                                       int fee, int experience) {
        if (!userRepository.existsByEmailIgnoreCase(email)) {
            adminService.createDoctor(new CreateDoctorRequest(
                    name, email, "Doctor@123", specialization, qualification, fee, experience, List.of()));
        }
    }

    private void createStaffIfMissing(String name, String email, StaffType type) {
        if (!userRepository.existsByEmailIgnoreCase(email)) {
            adminService.createStaff(new CreateStaffRequest(name, email, "Staff@12345", type));
        }
    }
}
