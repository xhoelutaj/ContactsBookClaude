using System.ComponentModel.DataAnnotations;

namespace ContactsBook.Models
{
    public class ContactEmail
    {
        public int Id { get; set; }

        [EmailAddress]
        public string Email { get; set; }
        public int ContactId { get; set; }

        public Contact Contact { get; set; }
    }
}
