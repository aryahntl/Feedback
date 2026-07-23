using System;
namespace FeedbackAPI.Models
{
	public class FeedbackAnswerResponse
	{
		#region Fields

		private int feedbackAnswerResponseID;
		private int feedbackResponseID;
		private int feedbackQuestionID;
		private string? answerText;
		private int answerRating;
		private DateTime dateAdded;
		private DateTime dateModified;
		private string? updatedByUser;

		#endregion

		#region Constructors

		/// <summary>
		/// Initializes a new instance of the FeedbackAnswerResponse class.
		/// </summary>
		public FeedbackAnswerResponse()
		{
		}

		/// <summary>
		/// Initializes a new instance of the FeedbackAnswerResponse class.
		/// </summary>
		public FeedbackAnswerResponse(int feedbackResponseID, int feedbackQuestionID, string answerText, int answerRating, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.feedbackResponseID = feedbackResponseID;
			this.feedbackQuestionID = feedbackQuestionID;
			this.answerText = answerText;
			this.answerRating = answerRating;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		/// <summary>
		/// Initializes a new instance of the FeedbackAnswerResponse class.
		/// </summary>
		public FeedbackAnswerResponse(int feedbackAnswerResponseID, int feedbackResponseID, int feedbackQuestionID, string answerText, int answerRating, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.feedbackAnswerResponseID = feedbackAnswerResponseID;
			this.feedbackResponseID = feedbackResponseID;
			this.feedbackQuestionID = feedbackQuestionID;
			this.answerText = answerText;
			this.answerRating = answerRating;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		#endregion

		#region Properties
		/// <summary>
		/// Gets or sets the FeedbackAnswerResponseID value.
		/// </summary>
		public  int FeedbackAnswerResponseID
		{
			get { return feedbackAnswerResponseID; }
			set { feedbackAnswerResponseID = value; }
		}

		/// <summary>
		/// Gets or sets the FeedbackResponseID value.
		/// </summary>
		public  int FeedbackResponseID
		{
			get { return feedbackResponseID; }
			set { feedbackResponseID = value; }
		}

		/// <summary>
		/// Gets or sets the FeedbackQuestionID value.
		/// </summary>
		public  int FeedbackQuestionID
		{
			get { return feedbackQuestionID; }
			set { feedbackQuestionID = value; }
		}

		/// <summary>
		/// Gets or sets the AnswerText value.
		/// </summary>
		public  string? AnswerText
		{
			get { return answerText; }
			set { answerText = value; }
		}

		/// <summary>
		/// Gets or sets the AnswerRating value.
		/// </summary>
		public  int AnswerRating
		{
			get { return answerRating; }
			set { answerRating = value; }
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
		public  string? UpdatedByUser
		{
			get { return updatedByUser; }
			set { updatedByUser = value; }
		}

		#endregion
	}
}
