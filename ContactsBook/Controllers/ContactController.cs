using ClosedXML.Excel;
using ContactsBook.Data;
using ContactsBook.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Text;

namespace ContactsBook.Controllers
{
    public class ContactController : Controller
    {

        private readonly ApplicationDbContext _context;
        public ContactController(ApplicationDbContext context)
        {
            _context = context;
        }


        public IActionResult Index(string search, string field)
        {
            var contacts = _context.Contacts.Include(c => c.Emails).Include(c => c.Phones).Include(c => c.Addresses).ToList();
            contacts = SearchHelper(contacts, search, field );
            ViewBag.Search = search;
            ViewBag.Field = field;
            return View(contacts);
        }

        [Authorize(Roles = "Admin,Creator")]
        public IActionResult Create()
        {
            return View();
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        [Authorize(Roles = "Admin,Creator")]
        [ActionName("Create")]
        public IActionResult CreatePOST(Contact contact, List<string> emails, List<string> phones, List<string> addresses)
        {

            if (!String.IsNullOrEmpty(contact.FirstName) &&
                !String.IsNullOrEmpty(contact.LastName) &&
                _context.Contacts.Any(c => c.FirstName.ToLower() == contact.FirstName.ToLower() &&
                                           c.LastName.ToLower() == contact.LastName.ToLower()))
            {
                ModelState.AddModelError("", "Name already exists");
            }
            if (emails != null)
            {
                foreach (var email in emails)
                {
                    if (!new EmailAddressAttribute().IsValid(email))
                    {
                        ModelState.AddModelError("", "Invalid email");
                    }
                }
            }

            if (!ModelState.IsValid) return View(contact);

            if (emails != null && emails.Any())
                contact.Emails = emails.Where(e => !string.IsNullOrEmpty(e))
                                      .Select(e => new ContactEmail { Email = e })
                                      .ToList();

            if (phones != null && phones.Any())
                contact.Phones = phones.Where(p => !string.IsNullOrEmpty(p))
                                      .Select(p => new ContactPhone { Phone = p })
                                      .ToList();

            if (addresses != null && addresses.Any())
                contact.Addresses = addresses.Where(a => !string.IsNullOrEmpty(a))
                                      .Select(a => new ContactAddress { Address = a })
                                      .ToList();

            _context.Contacts.Add(contact);
            _context.SaveChanges();
            return RedirectToAction("Index");

        }

        [Authorize(Roles = "Admin,Updater")]
        public IActionResult Update(int? id)
        {
            if (id == null || id == 0)
            {
                return NotFound();
            }

            var contact = _context.Contacts.Include(c => c.Emails).Include(c => c.Phones).Include(c => c.Addresses).FirstOrDefault(c => c.Id == id);
            if (contact == null)
            {
                return NotFound();
            }
            return View(contact);
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        [Authorize(Roles = "Admin,Updater")]
        [ActionName("Update")]
        public IActionResult UpdatePOST(Contact contact, List<string> emails, List<string> phones, List<string> addresses)
        {

            if (!String.IsNullOrEmpty(contact.FirstName) &&
                !String.IsNullOrEmpty(contact.LastName) &&
                _context.Contacts.Any(c => c.FirstName.ToLower() == contact.FirstName.ToLower() &&
                                           c.LastName.ToLower() == contact.LastName.ToLower() &&
                                           c.Id != contact.Id))
            {
                ModelState.AddModelError("", "Name already exists");
            }

            string temp1 = contact.FirstName;
            string temp2 = contact.LastName;

            if (emails != null)
            {
                foreach (var email in emails)
                {
                    if (!new EmailAddressAttribute().IsValid(email))
                    {
                        ModelState.AddModelError("", "Invalid email");
                    }
                }
            }

            if (ModelState.IsValid)
            {
                contact = _context.Contacts.Include(c => c.Emails).Include(c => c.Phones).Include(c => c.Addresses).FirstOrDefault(c => c.Id == contact.Id);

                _context.Emails.RemoveRange(contact.Emails);
                if (emails != null && emails.Any())
                    contact.Emails = emails.Where(e => !string.IsNullOrEmpty(e))
                                          .Select(e => new ContactEmail { Email = e })
                                          .ToList();

                _context.Phones.RemoveRange(contact.Phones);
                if (phones != null && phones.Any())
                    contact.Phones = phones.Where(p => !string.IsNullOrEmpty(p))
                                          .Select(p => new ContactPhone { Phone = p })
                                          .ToList();

                _context.Addresses.RemoveRange(contact.Addresses);
                if (addresses != null && addresses.Any())
                    contact.Addresses = addresses.Where(a => !string.IsNullOrEmpty(a))
                                          .Select(a => new ContactAddress { Address = a })
                                          .ToList();
                contact.FirstName = temp1;
                contact.LastName = temp2;
                _context.Contacts.Update(contact);
                _context.SaveChanges();
                return RedirectToAction("Index");
            }

            contact = _context.Contacts.Include(c => c.Emails).Include(c => c.Phones).Include(c => c.Addresses).FirstOrDefault(c => c.Id == contact.Id);
            contact.FirstName = temp1;
            contact.LastName = temp2;
            return View(contact);

        }

        [Authorize(Roles = "Admin,Deleter")]
        public IActionResult Delete(int? id)
        {
            if (id == null || id == 0)
            {
                return NotFound();
            }

            var contact = _context.Contacts.Include(c => c.Emails).Include(c => c.Phones).Include(c => c.Addresses).FirstOrDefault(c => c.Id == id);
            if (contact == null)
            {
                return NotFound();
            }
            return View(contact);
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        [Authorize(Roles = "Admin,Deleter")]
        [ActionName("Delete")]
        public IActionResult DeletePOST(int id)
        {

            var contact = _context.Contacts.Find(id);
            if (contact == null)
            {
                return NotFound();
            }
            _context.Contacts.Remove(contact);
            _context.SaveChanges();
            return RedirectToAction("Index");
        }

        [Authorize(Roles = "Reader,Creator,Updater,Deleter,Admin")]
        public IActionResult Read(int? id)
        {
            if (id == null || id == 0)
            {
                return NotFound();
            }
            var contact = _context.Contacts.Include(c => c.Emails).Include(c => c.Phones).Include(c => c.Addresses).FirstOrDefault(c => c.Id == id);
            if (contact == null)
            {
                return NotFound();
            }
            return View(contact);
        }

        public IActionResult Export(string search, string field)
        {
            ViewBag.Search = search;
            ViewBag.Field = field;
            return View();
        }

        public IActionResult ExportCSV(string search, string field)
        {
            var contacts = _context.Contacts.Include(c => c.Emails).Include(c => c.Phones).Include(c => c.Addresses).ToList();
            contacts = SearchHelper(contacts, search, field);
            StringBuilder stringContacts = new StringBuilder("First Name, ");
            stringContacts.AppendLine("Last Name,Email,Phone,Address");
            foreach (var c in contacts)
            {
                stringContacts.AppendLine($"{c.FirstName}, {c.LastName}, {string.Join(";", c.Emails.Select(e => e.Email))}, {string.Join(";", c.Phones.Select(p => p.Phone))}, {string.Join(";", c.Addresses.Select(a => a.Address))}");

            }
            var stringAsByte = Encoding.UTF8.GetBytes(stringContacts.ToString());
            return File(stringAsByte, "text/csv", "Contacts.csv");
        }


        public IActionResult ExportExcel(string search, string field)
        {
            var contacts = _context.Contacts.Include(c => c.Emails).Include(c => c.Phones).Include(c => c.Addresses).ToList();
            contacts = SearchHelper(contacts, search, field);
            var wbook = new XLWorkbook();
            var wb = wbook.Worksheets.Add("Contacts");
            wb.Cell(1, 1).Value = "First Name";
            wb.Cell(1, 2).Value = "Last Name";
            wb.Cell(1, 3).Value = "Email";
            wb.Cell(1, 4).Value = "Phone";
            wb.Cell(1, 5).Value = "Address";
            int row = 2;
            foreach (var c in contacts)
            {
                wb.Cell(row, 1).Value = c.FirstName;
                wb.Cell(row, 2).Value = c.LastName;
                wb.Cell(row, 3).Value = string.Join(";", c.Emails.Select(e => e.Email));
                wb.Cell(row, 4).Value = string.Join(";", c.Phones.Select(p => p.Phone));
                wb.Cell(row, 5).Value = string.Join(";", c.Addresses.Select(a => a.Address));
                ++row;
            }

            var stream = new MemoryStream();
            wbook.SaveAs(stream);
               
          return File(stream.ToArray(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Contacts.xlsx");
            
        }


        private List<Contact> SearchHelper(List<Contact> contacts, string search, string field)
        {
            if(string.IsNullOrEmpty(search)) return contacts;
  
            if (field == "Name")
            {
                contacts = contacts.Where(c => c.FirstName.ToLower().Contains(search.ToLower()) || c.LastName.ToLower().Contains(search.ToLower())).ToList();
            }

            if (field == "Email")
            {
                contacts = contacts.Where(c => c.Emails.Any(e => e.Email.ToLower().Contains(search.ToLower()))).ToList();
            }

            if (field == "Phone")
            {
                contacts = contacts.Where(c => c.Phones.Any(e => e.Phone.ToLower().Contains(search.ToLower()))).ToList();
            }

            if (field == "Address")
            {
                contacts = contacts.Where(c => c.Addresses.Any(e => e.Address.ToLower().Contains(search.ToLower()))).ToList();
            }

            return contacts;

        }
    }
}
