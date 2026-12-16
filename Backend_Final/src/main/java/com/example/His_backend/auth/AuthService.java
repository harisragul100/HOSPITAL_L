package com.example.His_backend.auth;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.His_backend.admin.StaffProfile;
import com.example.His_backend.admin.StaffProfileRepository;
import com.example.His_backend.auth.dto.AuthResponse;
import com.example.His_backend.auth.dto.LoginRequest;
import com.example.His_backend.auth.dto.RegisterRequest;
import com.example.His_backend.auth.dto.UserInfo;
import com.example.His_backend.common.ApiException;
import com.example.His_backend.doctor.DoctorRepository;
import com.example.His_backend.patient.Patient;
import com.example.His_backend.patient.PatientRepository;
import com.example.His_backend.security.JwtService;
import com.example.His_backend.user.Role;
import com.example.His_backend.user.User;
import com.example.His_backend.user.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final StaffProfileRepository staffProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       PatientRepository patientRepository,
                       DoctorRepository doctorRepository,
                       StaffProfileRepository staffProfileRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.staffProfileRepository = staffProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> ApiException.unauthorized("INVALID_CREDENTIALS", "Invalid email or password"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw ApiException.unauthorized("INVALID_CREDENTIALS", "Invalid email or password");
        }
        if (!user.isActive()) {
            throw ApiException.forbidden("ACCOUNT_DISABLED", "Your account has been disabled. Contact the hospital admin.");
        }
        if (req.role() != null && req.role() != user.getRole()) {
            throw ApiException.forbidden("WRONG_PORTAL",
                    "This is not a " + req.role() + " account. Please use the " + user.getRole() + " login.");
        }
        return buildResponse(user);
    }

    /** Public registration: patients only. Doctors and staff are created by an admin. */
    @Transactional
    public AuthResponse registerPatient(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("EMAIL_EXISTS", "An account with this email already exists");
        }
        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.PATIENT);
        user.setActive(true);
        userRepository.save(user);

        Patient patient = new Patient();
        patient.setUser(user);
        patient.setPhone(req.phone().trim());
        patient.setAge(req.age());
        patient.setGender(req.gender());
        patient.setAddress(req.address());
        patientRepository.save(patient);

        return buildResponse(user);
    }

    @Transactional(readOnly = true)
    public UserInfo me(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.unauthorized("USER_NOT_FOUND", "Account no longer exists"));
        if (!user.isActive()) {
            throw ApiException.forbidden("ACCOUNT_DISABLED", "Your account has been disabled");
        }
        return toUserInfo(user);
    }

    private AuthResponse buildResponse(User user) {
        UserInfo info = toUserInfo(user);
        String token = jwtService.generateToken(user, info.staffType());
        return new AuthResponse(token, "Bearer", jwtService.getExpiresInSeconds(), info);
    }

    private UserInfo toUserInfo(User user) {
        String staffType = null;
        Long profileId = null;
        switch (user.getRole()) {
            case PATIENT -> profileId = patientRepository.findByUserId(user.getId()).map(Patient::getId).orElse(null);
            case DOCTOR -> profileId = doctorRepository.findByUserId(user.getId()).map(d -> d.getId()).orElse(null);
            case ADMIN -> {
                StaffProfile sp = staffProfileRepository.findByUserId(user.getId()).orElse(null);
                if (sp != null) {
                    staffType = sp.getStaffType().name();
                    profileId = sp.getId();
                }
            }
        }
        return new UserInfo(user.getId(), user.getName(), user.getEmail(), user.getRole(), staffType, profileId);
    }
}
