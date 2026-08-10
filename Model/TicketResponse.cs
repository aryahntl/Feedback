using System;
namespace CAPS_AI_Web.Models
{
	public class TicketResponse
	{
		#region Fields

		private int ticketResponseID;
		private int ticketID;
		private string responseType;
		private int employeeID;
		private string description;
		private string attachment;
		private string notificationEmails;
		private string signature;
		private DateTime dateAdded;
		private DateTime dateModified;
		private string updatedByUser;

		#endregion

		#region Constructors

		/// <summary>
		/// Initializes a new instance of the TicketResponse class.
		/// </summary>
		public TicketResponse()
		{
		}

		/// <summary>
		/// Initializes a new instance of the TicketResponse class.
		/// </summary>
		public TicketResponse(int ticketID, string responseType, int employeeID, string description, string attachment, string notificationEmails, string signature, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.ticketID = ticketID;
			this.responseType = responseType;
			this.employeeID = employeeID;
			this.description = description;
			this.attachment = attachment;
			this.notificationEmails = notificationEmails;
			this.signature = signature;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		/// <summary>
		/// Initializes a new instance of the TicketResponse class.
		/// </summary>
		public TicketResponse(int ticketResponseID, int ticketID, string responseType, int employeeID, string description, string attachment, string notificationEmails, string signature, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.ticketResponseID = ticketResponseID;
			this.ticketID = ticketID;
			this.responseType = responseType;
			this.employeeID = employeeID;
			this.description = description;
			this.attachment = attachment;
			this.notificationEmails = notificationEmails;
			this.signature = signature;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		#endregion

		#region Properties
		/// <summary>
		/// Gets or sets the TicketResponseID value.
		/// </summary>
		public  int TicketResponseID
		{
			get { return ticketResponseID; }
			set { ticketResponseID = value; }
		}

		/// <summary>
		/// Gets or sets the TicketID value.
		/// </summary>
		public  int TicketID
		{
			get { return ticketID; }
			set { ticketID = value; }
		}

		/// <summary>
		/// Gets or sets the ResponseType value.
		/// </summary>
		public  string ResponseType
		{
			get { return responseType; }
			set { responseType = value; }
		}

		/// <summary>
		/// Gets or sets the EmployeeID value.
		/// </summary>
		public  int EmployeeID
		{
			get { return employeeID; }
			set { employeeID = value; }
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
		/// Gets or sets the NotificationEmails value.
		/// </summary>
		public  string NotificationEmails
		{
			get { return notificationEmails; }
			set { notificationEmails = value; }
		}

		/// <summary>
		/// Gets or sets the Signature value.
		/// </summary>
		public  string Signature
		{
			get { return signature; }
			set { signature = value; }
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
