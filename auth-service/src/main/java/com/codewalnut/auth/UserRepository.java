package com.codewalnut.auth;
import org.springframework.data.mongodb.repository.MongoRepository;
public interface UserRepository extends MongoRepository<UserAccount,String> {}
