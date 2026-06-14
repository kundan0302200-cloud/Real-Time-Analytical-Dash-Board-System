package analytics_dashboard.services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import org.springframework.stereotype.Service;

import analytics_dashboard.models.Users;
import analytics_dashboard.repository.UsersRepository;

@Service
public class UsersService {

    @Autowired
    UsersRepository UR;

    @Autowired
    JwtService JWT;

   

    // ==========================================
    // SIGNUP
    // ==========================================

    public Object signup(Users U) {

        Map<String, Object> response =
                new HashMap<>();

        try {

            Object id =
                    UR.checkByEmail(U.getEmail());

            if (id != null) {

                response.put("code", 501);
                response.put(
                        "message",
                        "Email already registered"
                );

            } else {
                U.setRole(1);


                // ENCRYPT PASSWORD

                U.setPassword(
                       
                                U.getPassword()
                        
                );

                // SAVE USER

                UR.save(U);

                response.put("code", 200);
                response.put(
                        "message",
                        "User account created successfully"
                );
            }

        } catch (Exception e) {

            response.put("code", 500);
            response.put(
                    "message",
                    e.getMessage()
            );
        }

        return response;
    }


    // ==========================================
    // SIGNIN
    // ==========================================

    public Object signin(
            Map<String, Object> data
    ) {

        Map<String, Object> response =
                new HashMap<>();

        try {

            Users U =
                    (Users) UR.findByEmail(
                            data.get("email").toString()
                    );

            if (U == null) {

                response.put("code", 404);
                response.put(
                        "message",
                        "User Not Found"
                );

                return response;
            }

            // PASSWORD VALIDATION

            boolean passwordCheck = 
            		data.get("password") 
            		.toString() 
            		.equals(U.getPassword());

            if (passwordCheck) {

                response.put("code", 200);

                response.put(
                        "jwt",

                        JWT.generateJWT(
                                U.getId(),
                                U.getEmail(),
                                U.getRole()
                        )
                );

                response.put(
                        "role",
                        U.getRole()
                );

                response.put(
                        "fullname",
                        U.getFullname()
                );

            } else {

                response.put("code", 401);

                response.put(
                        "message",
                        "Invalid Credentials"
                );
            }

        } catch (Exception e) {

            response.put("code", 500);

            response.put(
                    "message",
                    e.getMessage()
            );
        }

        return response;
    }


    // ==========================================
    // USER INFO
    // ==========================================

    public Object uinfo(String token) {

        Map<String, Object> response =
                new HashMap<>();

        try {

            Map<String, Object> payload =
                    JWT.validateJWT(token);

            String email =
                    (String) payload.get("email");

            Users U =
                    (Users) UR.findByEmail(email);

            response.put("code", 200);

            response.put(
                    "fullname",
                    U.getFullname()
            );

            response.put(
                    "email",
                    U.getEmail()
            );

            response.put(
                    "role",
                    U.getRole()
            );

        } catch (Exception e) {

            response.put("code", 500);

            response.put(
                    "message",
                    e.getMessage()
            );
        }

        return response;
    }


    // ==========================================
    // GET PROFILE
    // ==========================================

    public Object getProfile(
            String token
    ) {

        Map<String, Object> response =
                new HashMap<>();

        try {

            Map<String, Object> payload =
                    JWT.validateJWT(token);

            String email =
                    (String) payload.get("email");

            Object user =
                    UR.profileByEmail(email);

            if (user == null) {

                response.put("code", 404);
                response.put(
                        "message",
                        "User Not Found"
                );

                return response;
            }

            Users U =
                    (Users) user;

            Map<String, Object> profile =
                    new HashMap<>();

            profile.put("id", U.getId());
            profile.put("fullname", U.getFullname());
            profile.put("phone", U.getPhone());
            profile.put("email", U.getEmail());
            profile.put("role", U.getRole());

            response.put("code", 200);

            response.put(
                    "user",
                    profile
            );

        } catch (Exception e) {

            response.put("code", 500);

            response.put(
                    "message",
                    e.getMessage()
            );
        }

        return response;
    }


    // ==========================================
    // GET ALL USERS
    // ==========================================

    public Object getAllUsers(
            int page,
            int size,
            String token
    ) {

        Map<String, Object> response =
                new HashMap<>();

        try {

            Map<String, Object> payload =
                    JWT.validateJWT(token);

            int role =
                    Integer.parseInt(
                            payload.get("role").toString()
                    );

            if (role != 3) {

                response.put("code", 403);
                response.put(
                        "message",
                        "Only admins can view all users"
                );

                return response;
            }

            Pageable pageable =
                    PageRequest.of(
                            page - 1,
                            size
                    );

            Page<Users> users =
                    UR.findAll(pageable);

            response.put("code", 200);

            response.put(
                    "page",
                    page
            );

            response.put(
                    "size",
                    size
            );

            response.put(
                    "totalpages",
                    users.getTotalPages()
            );

            response.put(
                    "users",
                    users.getContent()
            );

        } catch (Exception e) {

            response.put("code", 500);

            response.put(
                    "message",
                    e.getMessage()
            );
        }

        return response;
    }
    
    
    public Object saveUser(Users U, String token)
	 {
		 Map<String,Object>response = new HashMap<>();
		 try
	        {
			 JWT.validateJWT(token);
				Object id=UR.checkByEmail(U.getEmail());
				if(id!=null)
					throw new Exception("Email ID already registered");
				UR.save(U);
				response.put("code", 200);
				response.put("message","new user account has been created .");
	  
	        }catch(Exception e)
	        {
	            response.put("code", 500);
	            response.put("message", e.getMessage());
	        }
	        return response; 
	 }
    public Object deleteuser( Long ID,String token) {
		 Map<String, Object> response = new HashMap<>();
		 try {
			 JWT.validateJWT(token);
			 UR.deleteById(ID);
			 response.put("code",200);
			 response.put("message", "user has been deleted");
			 
		 } catch(Exception e) {
			 response.put("code",  500);
			 response.put("message", e.getMessage());
		 }
		 return response;
    }
    public Object getUserById(Long ID, String token)
	  {
	    Map<String, Object> response = new HashMap<>();
	    try
	    {
	      JWT.validateJWT(token); //Authorization
	      Users user = UR.findById(ID).get();
	      
	          response.put("code", 200);
	          response.put("user", user);
	    }catch(Exception e)
	    {
	      response.put("code", 500);
	      response.put("message", e.getMessage());
	    }
	    return response;
	  }

    public Object updateUser(Long ID, Users updatedUser, String token)
    {
        Map<String, Object> response = new HashMap<>();
        try
        {
            JWT.validateJWT(token);

            Users existingUser = UR.findById(ID).orElse(null);

            if (existingUser == null) {
                response.put("code", 404);
                response.put("message", "User Not Found");
                return response;
            }

            Object emailOwnerId = UR.checkByEmail(updatedUser.getEmail());

            if (emailOwnerId != null && !emailOwnerId.toString().equals(ID.toString())) {
                response.put("code", 501);
                response.put("message", "Email ID already registered");
                return response;
            }

            existingUser.setFullname(updatedUser.getFullname());
            existingUser.setPhone(updatedUser.getPhone());
            existingUser.setEmail(updatedUser.getEmail());
            existingUser.setRole(updatedUser.getRole());

            if (updatedUser.getPassword() != null && !updatedUser.getPassword().isBlank()) {
                existingUser.setPassword(updatedUser.getPassword());
            }

            UR.save(existingUser);

            response.put("code", 200);
            response.put("message", "user has been updated");
            response.put("user", existingUser);
        }
        catch(Exception e)
        {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }
    public Object searchUser(String key, String token)
	  {
	    Map<String, Object> response = new HashMap<>();
	    try
	    {
	      JWT.validateJWT(token);
	      List<Object> users = UR.searchUser(key);
	      response.put("code", 200);
	      response.put("users", users);
	    }catch(Exception e)
	    {
	      response.put("code", 500);
	      response.put("mescsage", e.getMessage());
	    }
	    return response;
	  }
}

    



