namespace ContactsBook.Models
{
    public class ContactAddress
    {
        public int Id { get; set; }
        public string Address { get; set; }
        public int ContactId { get; set; }

        public Contact Contact { get; set; }
    }
}
