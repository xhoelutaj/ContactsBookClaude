using Microsoft.AspNetCore.Identity.UI.Services;

namespace ContactsBook.Services
{
    public class FakeEmail : IEmailSender
    {
       public Task SendEmailAsync(string email, string subject, string htmlMessage)
        {
            return Task.CompletedTask;
        }

    }


   

}
