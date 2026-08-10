using System;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using Microsoft.Data.SqlClient;
using System.Data.SqlTypes;
using System.Collections.Generic;
using CAPS_AI_Web.Models;
using CAPS_AI_Web.DataAccessService;

namespace CAPS_AI_Web.API
{
	public class EmployeeAPI : Controller
	{
	public IActionResult Index()
	{
	return View();
	}
		/// <summary>
		/// Saves a record to the Employee table.
		/// </summary>
	[HttpPost]
	[Route("EmployeeInsert")]
		public  IActionResult EmployeeInsert([FromBody] Employee employee)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@OrganizationID", employee.OrganizationID == 0 ? SqlInt32.Null : employee.OrganizationID ),
				new SqlParameter("@EmployeeCode", employee.EmployeeCode),
				new SqlParameter("@FullName", employee.FullName),
				new SqlParameter("@PhoneNumber", employee.PhoneNumber),
				new SqlParameter("@EmailAddress", employee.EmailAddress),
				new SqlParameter("@EmploymentType", employee.EmploymentType),
				new SqlParameter("@UserRoleID", employee.UserRoleID == 0 ? SqlInt32.Null : employee.UserRoleID ),
				new SqlParameter("@ManagerID", employee.ManagerID == 0 ? SqlInt32.Null : employee.ManagerID ),
				new SqlParameter("@DateOfBirth", employee.DateOfBirth == DateTime.MinValue ? SqlDateTime.Null : employee.DateOfBirth ),
				new SqlParameter("@DateOfJoining", employee.DateOfJoining == DateTime.MinValue ? SqlDateTime.Null : employee.DateOfJoining ),
				new SqlParameter("@DateOfRelease", employee.DateOfRelease == DateTime.MinValue ? SqlDateTime.Null : employee.DateOfRelease ),
				new SqlParameter("@JobTitle", employee.JobTitle),
				new SqlParameter("@Gender", employee.Gender),
				new SqlParameter("@IdentificationNumber", employee.IdentificationNumber),
				new SqlParameter("@Remarks", employee.Remarks),
				new SqlParameter("@PanNumber", employee.PanNumber),
				new SqlParameter("@BloodGroup", employee.BloodGroup),
				new SqlParameter("@PhotoImage", employee.PhotoImage),
				new SqlParameter("@IsSupportAgent", employee.IsSupportAgent),
				new SqlParameter("@IsSalesRepresentative", employee.IsSalesRepresentative),
				new SqlParameter("@IsActive", employee.IsActive),
				new SqlParameter("@DateAdded", employee.DateAdded == DateTime.MinValue ? SqlDateTime.Null : employee.DateAdded ),
				new SqlParameter("@DateModified", employee.DateModified == DateTime.MinValue ? SqlDateTime.Null : employee.DateModified ),
				new SqlParameter("@UpdatedByUser", employee.UpdatedByUser)
			};

			employee.EmployeeID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "EmployeeInsert", parameters));
			return Ok(new {EmployeeID=employee.EmployeeID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Updates a record in the Employee table.
		/// </summary>
	[HttpPost]
	[Route("EmployeeUpdate")]
		public  IActionResult EmployeeUpdate([FromBody] Employee employee)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@EmployeeID", employee.EmployeeID == 0 ? SqlInt32.Null : employee.EmployeeID ),
				new SqlParameter("@OrganizationID", employee.OrganizationID == 0 ? SqlInt32.Null : employee.OrganizationID ),
				new SqlParameter("@EmployeeCode", employee.EmployeeCode),
				new SqlParameter("@FullName", employee.FullName),
				new SqlParameter("@PhoneNumber", employee.PhoneNumber),
				new SqlParameter("@EmailAddress", employee.EmailAddress),
				new SqlParameter("@EmploymentType", employee.EmploymentType),
				new SqlParameter("@UserRoleID", employee.UserRoleID == 0 ? SqlInt32.Null : employee.UserRoleID ),
				new SqlParameter("@ManagerID", employee.ManagerID == 0 ? SqlInt32.Null : employee.ManagerID ),
				new SqlParameter("@DateOfBirth", employee.DateOfBirth == DateTime.MinValue ? SqlDateTime.Null : employee.DateOfBirth ),
				new SqlParameter("@DateOfJoining", employee.DateOfJoining == DateTime.MinValue ? SqlDateTime.Null : employee.DateOfJoining ),
				new SqlParameter("@DateOfRelease", employee.DateOfRelease == DateTime.MinValue ? SqlDateTime.Null : employee.DateOfRelease ),
				new SqlParameter("@JobTitle", employee.JobTitle),
				new SqlParameter("@Gender", employee.Gender),
				new SqlParameter("@IdentificationNumber", employee.IdentificationNumber),
				new SqlParameter("@Remarks", employee.Remarks),
				new SqlParameter("@PanNumber", employee.PanNumber),
				new SqlParameter("@BloodGroup", employee.BloodGroup),
				new SqlParameter("@PhotoImage", employee.PhotoImage),
				new SqlParameter("@IsSupportAgent", employee.IsSupportAgent),
				new SqlParameter("@IsSalesRepresentative", employee.IsSalesRepresentative),
				new SqlParameter("@IsActive", employee.IsActive),
				new SqlParameter("@DateAdded", employee.DateAdded == DateTime.MinValue ? SqlDateTime.Null : employee.DateAdded ),
				new SqlParameter("@DateModified", employee.DateModified == DateTime.MinValue ? SqlDateTime.Null : employee.DateModified ),
				new SqlParameter("@UpdatedByUser", employee.UpdatedByUser)
			};

			 var EmployeeID = Convert.ToInt32(DataAccess.ExecuteNonQuery(CommandType.StoredProcedure, "EmployeeUpdate", parameters));
			return Ok(new {EmployeeID =EmployeeID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Deletes a record from the Employee table by its primary key.
		/// </summary>
	[HttpPost]
	[Route("EmployeeDelete")]
		public  IActionResult EmployeeDelete(int employeeID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@EmployeeID", employeeID)

			};

			 var employeeDeletedID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "EmployeeDelete", parameters));
			return Ok(new {EmployeeID =employeeDeletedID});
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the Employee table.
		/// </summary>
	[HttpPost]
	[Route("EmployeeSelect")]
		public IActionResult EmployeeSelect(int employeeID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@EmployeeID", employeeID)
,
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "EmployeeSelect", parameters))
			{
				List<Employee> EmployeeList = new List<Employee>();
				while (dataReader.Read())
				{
					Employee Employee = MakeEmployee(dataReader);
					EmployeeList.Add(Employee);
				}

				return  Ok(new {EmployeeList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the Employee table.
		/// </summary>
	[HttpPost]
	[Route("EmployeeSelectAll")]
		public IActionResult EmployeeSelectAll(){
		try
		{
			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "EmployeeSelectAll", null))
			{
				List<Employee> EmployeeList = new List<Employee>();
				while (dataReader.Read())
				{
					Employee Employee = MakeEmployee(dataReader);
					EmployeeList.Add(Employee);
				}

				return  Ok(new {EmployeeList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all records from the Employee table by a foreign key.
		/// </summary>
	[HttpPost]
	[Route("EmployeeSelectAllByOrganizationID")]
		public  IActionResult EmployeeSelectAllByOrganizationID(int organizationID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@OrganizationID", organizationID)

			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "EmployeeSelectAllByOrganizationID", parameters))
			{
				List<Employee> EmployeeList = new List<Employee>();
				while (dataReader.Read())
				{
					Employee Employee = MakeEmployee(dataReader);
					EmployeeList.Add(Employee);
				}

				return  Ok(new {EmployeeList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all query records from the Employee table by a ak=ll query.
		/// </summary>
	[HttpPost]
	[Route("EmployeeSelectAllByQuery")]
		public  IActionResult EmployeeSelectAllByQuery(string Query,string OrderByColumns)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@Query", Query),
				new SqlParameter("@OrderByColumns", OrderByColumns)
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "EmployeeSelectAllByQuery", parameters))
			{
				List<Employee> EmployeeList = new List<Employee>();
				while (dataReader.Read())
				{
					Employee Employee = MakeEmployee(dataReader);
					EmployeeList.Add(Employee);
				}

				return  Ok(new {EmployeeList});
			}
			}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Creates a new instance of the Employee class and populates it with data from the specified SqlDataReader.
		/// </summary>
		public  Employee MakeEmployee(SqlDataReader dataReader)
		{
			Employee employee = new Employee();
			employee.EmployeeID = DataAccess.GetInt32(dataReader, "EmployeeID", 0);
			employee.OrganizationID = DataAccess.GetInt32(dataReader, "OrganizationID", 0);
			employee.EmployeeCode = DataAccess.GetString(dataReader, "EmployeeCode", String.Empty);
			employee.FullName = DataAccess.GetString(dataReader, "FullName", String.Empty);
			employee.PhoneNumber = DataAccess.GetString(dataReader, "PhoneNumber", String.Empty);
			employee.EmailAddress = DataAccess.GetString(dataReader, "EmailAddress", String.Empty);
			employee.EmploymentType = DataAccess.GetString(dataReader, "EmploymentType", String.Empty);
			employee.UserRoleID = DataAccess.GetInt32(dataReader, "UserRoleID", 0);
			employee.ManagerID = DataAccess.GetInt32(dataReader, "ManagerID", 0);
			employee.DateOfBirth = DataAccess.GetDateTime(dataReader, "DateOfBirth", DateTime.MinValue);
			employee.DateOfJoining = DataAccess.GetDateTime(dataReader, "DateOfJoining", DateTime.MinValue);
			employee.DateOfRelease = DataAccess.GetDateTime(dataReader, "DateOfRelease", DateTime.MinValue);
			employee.JobTitle = DataAccess.GetString(dataReader, "JobTitle", String.Empty);
			employee.Gender = DataAccess.GetString(dataReader, "Gender", String.Empty);
			employee.IdentificationNumber = DataAccess.GetString(dataReader, "IdentificationNumber", String.Empty);
			employee.Remarks = DataAccess.GetString(dataReader, "Remarks", String.Empty);
			employee.PanNumber = DataAccess.GetString(dataReader, "PanNumber", String.Empty);
			employee.BloodGroup = DataAccess.GetString(dataReader, "BloodGroup", String.Empty);
			employee.PhotoImage = DataAccess.GetString(dataReader, "PhotoImage", String.Empty);
			employee.IsSupportAgent = DataAccess.GetBoolean(dataReader, "IsSupportAgent", false);
			employee.IsSalesRepresentative = DataAccess.GetBoolean(dataReader, "IsSalesRepresentative", false);
			employee.IsActive = DataAccess.GetBoolean(dataReader, "IsActive", false);
			employee.DateAdded = DataAccess.GetDateTime(dataReader, "DateAdded", DateTime.MinValue);
			employee.DateModified = DataAccess.GetDateTime(dataReader, "DateModified", DateTime.MinValue);
			employee.UpdatedByUser = DataAccess.GetString(dataReader, "UpdatedByUser", String.Empty);

			return employee;
		}

	}
	}
