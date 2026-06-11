using Microsoft.AspNetCore.Identity;

namespace ContactsBook.Data
{
    public class DataRoles
    {
        public static async Task CreateRoles(RoleManager<IdentityRole> role)
        {
            await CreateRoleHelper(role, "Reader");
            await CreateRoleHelper(role, "Creator");
            await CreateRoleHelper(role, "Updater");
            await CreateRoleHelper(role, "Deleter");
            await CreateRoleHelper(role, "Admin");
        }


        public static async Task CreateRoleHelper(RoleManager<IdentityRole> role, string r)
        {

            if (!await role.RoleExistsAsync(r))
            {
                await role.CreateAsync(new IdentityRole(r));
            }
        }

        public static async Task CreateAdmin(UserManager<IdentityUser> admin, string email, string password)
        {
            var anAdmin = await admin.FindByEmailAsync(email);
            if (anAdmin==null )
            {
                await admin.CreateAsync(new IdentityUser(email), password);
                var adminUser = await admin.FindByEmailAsync(email);
                await admin.AddToRoleAsync(adminUser, "Admin");
            }
            else {
               if(! await admin.IsInRoleAsync(anAdmin, "Admin"))
                {
                    await admin.AddToRoleAsync(anAdmin, "Admin");
                }
            }
            
        }
    }
}
