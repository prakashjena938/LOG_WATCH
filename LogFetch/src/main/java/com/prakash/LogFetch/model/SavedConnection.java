package com.prakash.LogFetch.model;


import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class SavedConnection {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private int id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private UserRegistry owner;
    private String nickname;
    private String ip;
    private int port;
    private String filePath;
    private String userName;

    @JsonIgnore
    private String password;

    private LocalDateTime time;

    @PrePersist
    void onCreate() {
        this.time = LocalDateTime.now();
    }
}