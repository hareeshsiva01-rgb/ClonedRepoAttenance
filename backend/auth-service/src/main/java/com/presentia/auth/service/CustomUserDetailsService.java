package com.presentia.auth.service;

import com.presentia.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

        com.presentia.auth.entity.UserEntity userEntity =
                userRepository.findByEmail(username)
                        .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

        String roleName = "ROLE_" + userEntity.getRole().name();

        List<org.springframework.security.core.GrantedAuthority> authorities =
                Collections.<org.springframework.security.core.GrantedAuthority>singletonList(
                        new SimpleGrantedAuthority(roleName)
                );

        return new User(
                userEntity.getEmail(),
                userEntity.getPasswordHash(),
                authorities
        );
    }
}
