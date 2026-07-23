using System;
namespace FeedbackAPI.Models
{
	public class FeedbackResponse
	{
		#region Fields

		private int feedbackResponseID;
		private int feedbackFromID;
		private string name;
		private string email;
		private string phone;
		private string organization;
		private string eventDatenDetail;
		private string userComment;
		private int rating;
		private DateTime dateAdded;
		private DateTime dateModified;
		private string updatedByUser;

		#endregion

		#region Constructors

		/// <summary>
		/// Initializes a new instance of the FeedbackResponse class.
		/// </summary>
		public FeedbackResponse()
		{
		}

		/// <summary>
		/// Initializes a new instance of the FeedbackResponse class.
		/// </summary>
		public FeedbackResponse(int feedbackFromID, string name, string email, string phone, string organization, string eventDatenDetail, string userComment, int rating, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.feedbackFromID = feedbackFromID;
			this.name = name;
			this.email = email;
			this.phone = phone;
			this.organization = organization;
			this.eventDatenDetail = eventDatenDetail;
			this.userComment = userComment;
			this.rating = rating;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		/// <summary>
		/// Initializes a new instance of the FeedbackResponse class.
		/// </summary>
		public FeedbackResponse(int feedbackResponseID, int feedbackFromID, string name, string email, string phone, string organization, string eventDatenDetail, string userComment, int rating, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.feedbackResponseID = feedbackResponseID;
			this.feedbackFromID = feedbackFromID;
			this.name = name;
			this.email = email;
			this.phone = phone;
			this.organization = organization;
			this.eventDatenDetail = eventDatenDetail;
			this.userComment = userComment;
			this.rating = rating;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		#endregion

		#region Properties
		/// <summary>
		/// Gets or sets the FeedbackResponseID value.
		/// </summary>
		public  int FeedbackResponseID
		{
			get { return feedbackResponseID; }
			set { feedbackResponseID = value; }
		}

		/// <summary>
		/// Gets or sets the FeedbackFromID value.
		/// </summary>
		public  int FeedbackFromID
		{
			get { return feedbackFromID; }
			set { feedbackFromID = value; }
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
		/// Gets or sets the Email value.
		/// </summary>
		public  string Email
		{
			get { return email; }
			set { email = value; }
		}

		/// <summary>
		/// Gets or sets the Phone value.
		/// </summary>
		public  string Phone
		{
			get { return phone; }
			set { phone = value; }
		}

		/// <summary>
		/// Gets or sets the Organization value.
		/// </summary>
		public  string Organization
		{
			get { return organization; }
			set { organization = value; }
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
		/// Gets or sets the UserComment value.
		/// </summary>
		public  string UserComment
		{
			get { return userComment; }
			set { userComment = value; }
		}

		/// <summary>
		/// Gets or sets the Rating value.
		/// </summary>
		public  int Rating
		{
			get { return rating; }
			set { rating = value; }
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
