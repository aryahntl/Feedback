using System;
namespace CAPS_AI_Web.Models
{
	public class Ticket
	{
		#region Fields

		private int ticketID;
		private int organizationID;
		private string ticketSequence;
		private int contactID;
		private string email;
		private string name;
		private string subject;
		private string description;
		private string attachment;
		private int assignedToEmployeeID;
		private string status;
		private string priority;
		private string manWorkingHours;
		private string percentageCompleted;
		private string type;
		private string source;
		private bool isResolved;
		private bool isClosed;
		private bool firstResponseDue;
		private DateTime resolutionDue;
		private string tags;
		private DateTime dateAdded;
		private DateTime dateModified;
		private string updatedByUser;

		#endregion

		#region Constructors

		/// <summary>
		/// Initializes a new instance of the Ticket class.
		/// </summary>
		public Ticket()
		{
		}

		/// <summary>
		/// Initializes a new instance of the Ticket class.
		/// </summary>
		public Ticket(int organizationID, string ticketSequence, int contactID, string email, string name, string subject, string description, string attachment, int assignedToEmployeeID, string status, string priority, string manWorkingHours, string percentageCompleted, string type, string source, bool isResolved, bool isClosed, bool firstResponseDue, DateTime resolutionDue, string tags, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.organizationID = organizationID;
			this.ticketSequence = ticketSequence;
			this.contactID = contactID;
			this.email = email;
			this.name = name;
			this.subject = subject;
			this.description = description;
			this.attachment = attachment;
			this.assignedToEmployeeID = assignedToEmployeeID;
			this.status = status;
			this.priority = priority;
			this.manWorkingHours = manWorkingHours;
			this.percentageCompleted = percentageCompleted;
			this.type = type;
			this.source = source;
			this.isResolved = isResolved;
			this.isClosed = isClosed;
			this.firstResponseDue = firstResponseDue;
			this.resolutionDue = resolutionDue;
			this.tags = tags;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		/// <summary>
		/// Initializes a new instance of the Ticket class.
		/// </summary>
		public Ticket(int ticketID, int organizationID, string ticketSequence, int contactID, string email, string name, string subject, string description, string attachment, int assignedToEmployeeID, string status, string priority, string manWorkingHours, string percentageCompleted, string type, string source, bool isResolved, bool isClosed, bool firstResponseDue, DateTime resolutionDue, string tags, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.ticketID = ticketID;
			this.organizationID = organizationID;
			this.ticketSequence = ticketSequence;
			this.contactID = contactID;
			this.email = email;
			this.name = name;
			this.subject = subject;
			this.description = description;
			this.attachment = attachment;
			this.assignedToEmployeeID = assignedToEmployeeID;
			this.status = status;
			this.priority = priority;
			this.manWorkingHours = manWorkingHours;
			this.percentageCompleted = percentageCompleted;
			this.type = type;
			this.source = source;
			this.isResolved = isResolved;
			this.isClosed = isClosed;
			this.firstResponseDue = firstResponseDue;
			this.resolutionDue = resolutionDue;
			this.tags = tags;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		#endregion

		#region Properties
		/// <summary>
		/// Gets or sets the TicketID value.
		/// </summary>
		public  int TicketID
		{
			get { return ticketID; }
			set { ticketID = value; }
		}

		/// <summary>
		/// Gets or sets the OrganizationID value.
		/// </summary>
		public  int OrganizationID
		{
			get { return organizationID; }
			set { organizationID = value; }
		}

		/// <summary>
		/// Gets or sets the TicketSequence value.
		/// </summary>
		public  string TicketSequence
		{
			get { return ticketSequence; }
			set { ticketSequence = value; }
		}

		/// <summary>
		/// Gets or sets the ContactID value.
		/// </summary>
		public  int ContactID
		{
			get { return contactID; }
			set { contactID = value; }
		}

		/// <summary>
		/// Gets or sets the Email value.
		/// </summary>
		public  string Email
		{
			get { return email; }
			set { email = value; }
		}

		/// <summary>
		/// Gets or sets the Name value.
		/// </summary>
		public  string Name
		{
			get { return name; }
			set { name = value; }
		}

		/// <summary>
		/// Gets or sets the Subject value.
		/// </summary>
		public  string Subject
		{
			get { return subject; }
			set { subject = value; }
		}

		/// <summary>
		/// Gets or sets the Description value.
		/// </summary>
		public  string Description
		{
			get { return description; }
			set { description = value; }
		}

		/// <summary>
		/// Gets or sets the Attachment value.
		/// </summary>
		public  string Attachment
		{
			get { return attachment; }
			set { attachment = value; }
		}

		/// <summary>
		/// Gets or sets the AssignedToEmployeeID value.
		/// </summary>
		public  int AssignedToEmployeeID
		{
			get { return assignedToEmployeeID; }
			set { assignedToEmployeeID = value; }
		}

		/// <summary>
		/// Gets or sets the Status value.
		/// </summary>
		public  string Status
		{
			get { return status; }
			set { status = value; }
		}

		/// <summary>
		/// Gets or sets the Priority value.
		/// </summary>
		public  string Priority
		{
			get { return priority; }
			set { priority = value; }
		}

		/// <summary>
		/// Gets or sets the ManWorkingHours value.
		/// </summary>
		public  string ManWorkingHours
		{
			get { return manWorkingHours; }
			set { manWorkingHours = value; }
		}

		/// <summary>
		/// Gets or sets the PercentageCompleted value.
		/// </summary>
		public  string PercentageCompleted
		{
			get { return percentageCompleted; }
			set { percentageCompleted = value; }
		}

		/// <summary>
		/// Gets or sets the Type value.
		/// </summary>
		public  string Type
		{
			get { return type; }
			set { type = value; }
		}

		/// <summary>
		/// Gets or sets the Source value.
		/// </summary>
		public  string Source
		{
			get { return source; }
			set { source = value; }
		}

		/// <summary>
		/// Gets or sets the IsResolved value.
		/// </summary>
		public  bool IsResolved
		{
			get { return isResolved; }
			set { isResolved = value; }
		}

		/// <summary>
		/// Gets or sets the IsClosed value.
		/// </summary>
		public  bool IsClosed
		{
			get { return isClosed; }
			set { isClosed = value; }
		}

		/// <summary>
		/// Gets or sets the FirstResponseDue value.
		/// </summary>
		public  bool FirstResponseDue
		{
			get { return firstResponseDue; }
			set { firstResponseDue = value; }
		}

		/// <summary>
		/// Gets or sets the ResolutionDue value.
		/// </summary>
		public  DateTime ResolutionDue
		{
			get { return resolutionDue; }
			set { resolutionDue = value; }
		}

		/// <summary>
		/// Gets or sets the Tags value.
		/// </summary>
		public  string Tags
		{
			get { return tags; }
			set { tags = value; }
		}

		/// <summary>
		/// Gets or sets the DateAdded value.
		/// </summary>
		public  DateTime DateAdded
		{
			get { return dateAdded; }
			set { dateAdded = value; }
		}

		/// <summary>
		/// Gets or sets the DateModified value.
		/// </summary>
		public  DateTime DateModified
		{
			get { return dateModified; }
			set { dateModified = value; }
		}

		/// <summary>
		/// Gets or sets the UpdatedByUser value.
		/// </summary>
		public  string UpdatedByUser
		{
			get { return updatedByUser; }
			set { updatedByUser = value; }
		}

		#endregion
	}
}
