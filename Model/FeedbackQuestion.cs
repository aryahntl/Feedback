using System;
namespace CAPS_AI_Web.Models
{
	public class FeedbackQuestion
	{
		#region Fields

		private int feedbackQuestionID;
		private int feedbackFormID;
		private string questionText;
		private string questionType;
		private string options;
		private bool isRequired;
		private int displayOrder;
		private bool isActive;
		private DateTime dateAdded;
		private DateTime dateModified;
		private string updatedByUser;

		#endregion

		#region Constructors

		/// <summary>
		/// Initializes a new instance of the FeedbackQuestion class.
		/// </summary>
		public FeedbackQuestion()
		{
		}

		/// <summary>
		/// Initializes a new instance of the FeedbackQuestion class.
		/// </summary>
		public FeedbackQuestion(int feedbackFormID, string questionText, string questionType, string options, bool isRequired, int displayOrder, bool isActive, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.feedbackFormID = feedbackFormID;
			this.questionText = questionText;
			this.questionType = questionType;
			this.options = options;
			this.isRequired = isRequired;
			this.displayOrder = displayOrder;
			this.isActive = isActive;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		/// <summary>
		/// Initializes a new instance of the FeedbackQuestion class.
		/// </summary>
		public FeedbackQuestion(int feedbackQuestionID, int feedbackFormID, string questionText, string questionType, string options, bool isRequired, int displayOrder, bool isActive, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.feedbackQuestionID = feedbackQuestionID;
			this.feedbackFormID = feedbackFormID;
			this.questionText = questionText;
			this.questionType = questionType;
			this.options = options;
			this.isRequired = isRequired;
			this.displayOrder = displayOrder;
			this.isActive = isActive;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		#endregion

		#region Properties
		/// <summary>
		/// Gets or sets the FeedbackQuestionID value.
		/// </summary>
		public  int FeedbackQuestionID
		{
			get { return feedbackQuestionID; }
			set { feedbackQuestionID = value; }
		}

		/// <summary>
		/// Gets or sets the FeedbackFormID value.
		/// </summary>
		public  int FeedbackFormID
		{
			get { return feedbackFormID; }
			set { feedbackFormID = value; }
		}

		/// <summary>
		/// Gets or sets the QuestionText value.
		/// </summary>
		public  string QuestionText
		{
			get { return questionText; }
			set { questionText = value; }
		}

		/// <summary>
		/// Gets or sets the QuestionType value.
		/// </summary>
		public  string QuestionType
		{
			get { return questionType; }
			set { questionType = value; }
		}

		/// <summary>
		/// Gets or sets the Options value.
		/// </summary>
		public  string Options
		{
			get { return options; }
			set { options = value; }
		}

		/// <summary>
		/// Gets or sets the IsRequired value.
		/// </summary>
		public  bool IsRequired
		{
			get { return isRequired; }
			set { isRequired = value; }
		}

		/// <summary>
		/// Gets or sets the DisplayOrder value.
		/// </summary>
		public  int DisplayOrder
		{
			get { return displayOrder; }
			set { displayOrder = value; }
		}

		/// <summary>
		/// Gets or sets the IsActive value.
		/// </summary>
		public  bool IsActive
		{
			get { return isActive; }
			set { isActive = value; }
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
