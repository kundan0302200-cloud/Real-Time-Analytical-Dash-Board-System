package analytics_dashboard.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
        name = "role_mapping",
        uniqueConstraints = @UniqueConstraint(columnNames = {"role_id", "menu_id"})
)
public class RoleMapping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long rmid;

    @Column(name = "role_id", nullable = false)
    Long roleId;

    @Column(name = "menu_id", nullable = false)
    Long menuId;

    public Long getRmid() {
        return rmid;
    }

    public void setRmid(Long rmid) {
        this.rmid = rmid;
    }

    public Long getRoleId() {
        return roleId;
    }

    public void setRoleId(Long roleId) {
        this.roleId = roleId;
    }

    public Long getMenuId() {
        return menuId;
    }

    public void setMenuId(Long menuId) {
        this.menuId = menuId;
    }

    @Override
    public String toString() {
        return "RoleMapping [rmid=" + rmid + ", roleId=" + roleId + ", menuId=" + menuId + "]";
    }
}
