using System.ComponentModel.DataAnnotations;

namespace ContactsBook.Models
{
    public class Contact
    {
        public int Id { get; set; }
        [Required]
        public string FirstName { get; set; }
        [Required]
       public string LastName { get; set; }
       

        public List<ContactEmail> Emails { get; set; }
        public List<ContactPhone> Phones { get; set; }

        public List<ContactAddress> Addresses { get; set; }

       

    }
}
