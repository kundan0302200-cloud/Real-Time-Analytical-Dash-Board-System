package analytics_dashboard.repository;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import analytics_dashboard.models.Users;

@Repository public interface UsersRepository extends JpaRepository<Users, Long>
{ // ========================================== // CHECK EMAIL EXISTS // ==========================================
	@Query("select U.id from Users U where U.email = :email")
	public Object checkByEmail( @Param("email") String email );
	
	// ========================================== // VALIDATE CREDENTIALS // ==========================================
	@Query("select U.role from Users U where U.email=:email")
	public Object validateCredentials( @Param("email") String email );
	// ========================================== // FIND USER BY EMAIL // ==========================================
	@Query("select U from Users U where U.email = :email")
	public Object findByEmail( @Param("email") String email );
	// ========================================== // PROFILE BY EMAIL // ==========================================
	@Query("select U from Users U where U.email = :email")
	public Object profileByEmail( @Param("email") String email );
	@Query("select U from Users U where lower(U.fullname) like concat('%', lower(:key), '%') or lower(U.email) like concat('%', lower(:key), '%')")
	  public List<Object> searchUser(@Param("key") String key);
	
	
	}

