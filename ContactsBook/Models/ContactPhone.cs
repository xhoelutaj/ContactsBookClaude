namespace ContactsBook.Models
{
    public class ContactPhone
    {
        public int Id { get; set; }
        public string Phone { get; set; }
        public int ContactId { get; set; }

        public Contact Contact { get; set; }
    }
}
