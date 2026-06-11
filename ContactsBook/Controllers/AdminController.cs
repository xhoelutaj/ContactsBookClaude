using ContactsBook.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;


namespace ContactsBook.Controllers
{
    public class AdminController : Controller
    {
        private readonly UserManager<IdentityUser> _user;
        private readonly RoleManager<IdentityUser> _role;
        public AdminController(RoleManager<IdentityRole> role, UserManager<IdentityUser> user) {
            _user = user;
        }

        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Index()
        {

            var dict = new Dictionary<IdentityUser, IList<string>>();
            var users = _user.Users.ToList();
            foreach (var v in users) {
                var roles = await _user.GetRolesAsync(v);
                dict.Add(v, roles);
            }

            return View(dict);
        }

        public async Task<IActionResult> AssignRoles(string id, string role)
        {
            var ID = await _user.FindByIdAsync(id);
            await _user.AddToRoleAsync(ID, role);
            return RedirectToAction("Index");

        }

        public async Task<IActionResult> DeletePOST(string id)
        {

            var ID = await _user.FindByIdAsync(id);
            var isAdmin = await _user.IsInRoleAsync(ID, "Admin");
            var admins = await _user.GetUsersInRoleAsync("Admin");
            if (isAdmin && admins.Count == 1)
            {
                TempData["Error"] = "Cannot delete the last admin";
                return RedirectToAction("Index");
            }
            else
            {
                await _user.DeleteAsync(ID);
                return RedirectToAction("Index");
            }
            
        }
    }
}

