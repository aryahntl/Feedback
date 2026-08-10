using System;
namespace CAPS_AI_Web.Models
{
	public class Employee
	{
		#region Fields

		private int employeeID;
		private int organizationID;
		private string employeeCode;
		private string fullName;
		private string phoneNumber;
		private string emailAddress;
		private string employmentType;
		private int userRoleID;
		private int managerID;
		private DateTime dateOfBirth;
		private DateTime dateOfJoining;
		private DateTime dateOfRelease;
		private string jobTitle;
		private string gender;
		private string identificationNumber;
		private string remarks;
		private string panNumber;
		private string bloodGroup;
		private string photoImage;
		private bool isSupportAgent;
		private bool isSalesRepresentative;
		private bool isActive;
		private DateTime dateAdded;
		private DateTime dateModified;
		private string updatedByUser;

		#endregion

		#region Constructors

		/// <summary>
		/// Initializes a new instance of the Employee class.
		/// </summary>
		public Employee()
		{
		}

		/// <summary>
		/// Initializes a new instance of the Employee class.
		/// </summary>
		public Employee(int organizationID, string employeeCode, string fullName, string phoneNumber, string emailAddress, string employmentType, int userRoleID, int managerID, DateTime dateOfBirth, DateTime dateOfJoining, DateTime dateOfRelease, string jobTitle, string gender, string identificationNumber, string remarks, string panNumber, string bloodGroup, string photoImage, bool isSupportAgent, bool isSalesRepresentative, bool isActive, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.organizationID = organizationID;
			this.employeeCode = employeeCode;
			this.fullName = fullName;
			this.phoneNumber = phoneNumber;
			this.emailAddress = emailAddress;
			this.employmentType = employmentType;
			this.userRoleID = userRoleID;
			this.managerID = managerID;
			this.dateOfBirth = dateOfBirth;
			this.dateOfJoining = dateOfJoining;
			this.dateOfRelease = dateOfRelease;
			this.jobTitle = jobTitle;
			this.gender = gender;
			this.identificationNumber = identificationNumber;
			this.remarks = remarks;
			this.panNumber = panNumber;
			this.bloodGroup = bloodGroup;
			this.photoImage = photoImage;
			this.isSupportAgent = isSupportAgent;
			this.isSalesRepresentative = isSalesRepresentative;
			this.isActive = isActive;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		/// <summary>
		/// Initializes a new instance of the Employee class.
		/// </summary>
		public Employee(int employeeID, int organizationID, string employeeCode, string fullName, string phoneNumber, string emailAddress, string employmentType, int userRoleID, int managerID, DateTime dateOfBirth, DateTime dateOfJoining, DateTime dateOfRelease, string jobTitle, string gender, string identificationNumber, string remarks, string panNumber, string bloodGroup, string photoImage, bool isSupportAgent, bool isSalesRepresentative, bool isActive, DateTime dateAdded, DateTime dateModified, string updatedByUser)
		{
			this.employeeID = employeeID;
			this.organizationID = organizationID;
			this.employeeCode = employeeCode;
			this.fullName = fullName;
			this.phoneNumber = phoneNumber;
			this.emailAddress = emailAddress;
			this.employmentType = employmentType;
			this.userRoleID = userRoleID;
			this.managerID = managerID;
			this.dateOfBirth = dateOfBirth;
			this.dateOfJoining = dateOfJoining;
			this.dateOfRelease = dateOfRelease;
			this.jobTitle = jobTitle;
			this.gender = gender;
			this.identificationNumber = identificationNumber;
			this.remarks = remarks;
			this.panNumber = panNumber;
			this.bloodGroup = bloodGroup;
			this.photoImage = photoImage;
			this.isSupportAgent = isSupportAgent;
			this.isSalesRepresentative = isSalesRepresentative;
			this.isActive = isActive;
			this.dateAdded = dateAdded;
			this.dateModified = dateModified;
			this.updatedByUser = updatedByUser;
		}

		#endregion

		#region Properties
		/// <summary>
		/// Gets or sets the EmployeeID value.
		/// </summary>
		public  int EmployeeID
		{
			get { return employeeID; }
			set { employeeID = value; }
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
		/// Gets or sets the EmployeeCode value.
		/// </summary>
		public  string EmployeeCode
		{
			get { return employeeCode; }
			set { employeeCode = value; }
		}

		/// <summary>
		/// Gets or sets the FullName value.
		/// </summary>
		public  string FullName
		{
			get { return fullName; }
			set { fullName = value; }
		}

		/// <summary>
		/// Gets or sets the PhoneNumber value.
		/// </summary>
		public  string PhoneNumber
		{
			get { return phoneNumber; }
			set { phoneNumber = value; }
		}

		/// <summary>
		/// Gets or sets the EmailAddress value.
		/// </summary>
		public  string EmailAddress
		{
			get { return emailAddress; }
			set { emailAddress = value; }
		}

		/// <summary>
		/// Gets or sets the EmploymentType value.
		/// </summary>
		public  string EmploymentType
		{
			get { return employmentType; }
			set { employmentType = value; }
		}

		/// <summary>
		/// Gets or sets the UserRoleID value.
		/// </summary>
		public  int UserRoleID
		{
			get { return userRoleID; }
			set { userRoleID = value; }
		}

		/// <summary>
		/// Gets or sets the ManagerID value.
		/// </summary>
		public  int ManagerID
		{
			get { return managerID; }
			set { managerID = value; }
		}

		/// <summary>
		/// Gets or sets the DateOfBirth value.
		/// </summary>
		public  DateTime DateOfBirth
		{
			get { return dateOfBirth; }
			set { dateOfBirth = value; }
		}

		/// <summary>
		/// Gets or sets the DateOfJoining value.
		/// </summary>
		public  DateTime DateOfJoining
		{
			get { return dateOfJoining; }
			set { dateOfJoining = value; }
		}

		/// <summary>
		/// Gets or sets the DateOfRelease value.
		/// </summary>
		public  DateTime DateOfRelease
		{
			get { return dateOfRelease; }
			set { dateOfRelease = value; }
		}

		/// <summary>
		/// Gets or sets the JobTitle value.
		/// </summary>
		public  string JobTitle
		{
			get { return jobTitle; }
			set { jobTitle = value; }
		}

		/// <summary>
		/// Gets or sets the Gender value.
		/// </summary>
		public  string Gender
		{
			get { return gender; }
			set { gender = value; }
		}

		/// <summary>
		/// Gets or sets the IdentificationNumber value.
		/// </summary>
		public  string IdentificationNumber
		{
			get { return identificationNumber; }
			set { identificationNumber = value; }
		}

		/// <summary>
		/// Gets or sets the Remarks value.
		/// </summary>
		public  string Remarks
		{
			get { return remarks; }
			set { remarks = value; }
		}

		/// <summary>
		/// Gets or sets the PanNumber value.
		/// </summary>
		public  string PanNumber
		{
			get { return panNumber; }
			set { panNumber = value; }
		}

		/// <summary>
		/// Gets or sets the BloodGroup value.
		/// </summary>
		public  string BloodGroup
		{
			get { return bloodGroup; }
			set { bloodGroup = value; }
		}

		/// <summary>
		/// Gets or sets the PhotoImage value.
		/// </summary>
		public  string PhotoImage
		{
			get { return photoImage; }
			set { photoImage = value; }
		}

		/// <summary>
		/// Gets or sets the IsSupportAgent value.
		/// </summary>
		public  bool IsSupportAgent
		{
			get { return isSupportAgent; }
			set { isSupportAgent = value; }
		}

		/// <summary>
		/// Gets or sets the IsSalesRepresentative value.
		/// </summary>
		public  bool IsSalesRepresentative
		{
			get { return isSalesRepresentative; }
			set { isSalesRepresentative = value; }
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
