package com.prakash.LogFetch.repo;

import com.prakash.LogFetch.model.SavedConnection;
import com.prakash.LogFetch.model.UserRegistry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface savedConnectionRepo extends JpaRepository<SavedConnection, Integer> {
    List<SavedConnection> findByOwnerOrderByTimeDesc(UserRegistry owner);
}
