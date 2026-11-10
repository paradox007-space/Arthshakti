package in.arthshakti.service.auth;

import in.arthshakti.config.JwtTokenProvider;
import in.arthshakti.domain.User;
import in.arthshakti.domain.enums.Role;
import in.arthshakti.dto.auth.AuthResponse;
import in.arthshakti.dto.auth.LoginRequest;
import in.arthshakti.dto.auth.RegisterRequest;
import in.arthshakti.repository.UserRepository;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        if ("SUSPENDED".equalsIgnoreCase(user.getStatus())) {
            throw new BadCredentialsException("Account is suspended. Contact compliance.");
        }

        String token = jwtTokenProvider.generateToken(user);
        return new AuthResponse(token, user.getId(), user.getEmail(), user.getFullName(), user.getRole().name());
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        String userId = "usr_" + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        String encodedPass = passwordEncoder.encode(request.getPassword());

        User newUser = new User(
                userId,
                request.getEmail(),
                encodedPass,
                request.getFullName(),
                Role.USER,
                request.getPhone()
        );

        userRepository.save(newUser);
        String token = jwtTokenProvider.generateToken(newUser);
        return new AuthResponse(token, newUser.getId(), newUser.getEmail(), newUser.getFullName(), newUser.getRole().name());
    }

    public User getUserById(@NonNull String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));
    }
}
