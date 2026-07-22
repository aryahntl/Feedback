using System;
namespace CAPS_AI_Web.Models
{
	public class FeedbackForm
	{
		#region Fields

		private int feedbackFormID;
		private int employeeID;
		private string relatedTo;
		private string eventDatenDetail;
		private string signature;
		private string qRLink;
		private DateTime dateAdded;
		private DateTime dateModified;
		private string updatedByUser;

		#endregion

		#region Constructors

		/// <summary>
		/// Initializes a new instance of the FeedbackForm class.
		/// </summary>
		public FeedbackForm()
		{
		}

		/// <summary>
		/// Initializes a new instance of the FeedbackForm class.
		/// </summary>
		public FeedbackForm(int employeeID, string relatedTo, string eventDatenDetail, string signature, string qRLink, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.employeeID = employeeID;
			this.relatedTo = relatedTo;
			this.eventDatenDetail = eventDatenDetail;
			this.signature = signature;
			this.qRLink = qRLink;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		/// <summary>
		/// Initializes a new instance of the FeedbackForm class.
		/// </summary>
		public FeedbackForm(int feedbackFormID, int employeeID, string relatedTo, string eventDatenDetail, string signature, string qRLink, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.feedbackFormID = feedbackFormID;
			this.employeeID = employeeID;
			this.relatedTo = relatedTo;
			this.eventDatenDetail = eventDatenDetail;
			this.signature = signature;
			this.qRLink = qRLink;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		#endregion

		#region Properties
		/// <summary>
		/// Gets or sets the FeedbackFormID value.
		/// </summary>
		public  int FeedbackFormID
		{
			get { return feedbackFormID; }
			set { feedbackFormID = value; }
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
		/// Gets or sets the RelatedTo value.
		/// </summary>
		public  string RelatedTo
		{
			get { return relatedTo; }
			set { relatedTo = value; }
		}

		/// <summary>
		/// Gets or sets the EventDatenDetail value.
		/// </summary>
		public  string EventDatenDetail
		{
			get { return eventDatenDetail; }
			set { eventDatenDetail = value; }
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
		/// Gets or sets the QRLink value.
		/// </summary>
		public  string QRLink
		{
			get { return qRLink; }
			set { qRLink = value; }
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
