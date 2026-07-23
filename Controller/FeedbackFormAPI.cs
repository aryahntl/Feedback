using System;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using Microsoft.Data.SqlClient;
using System.Data.SqlTypes;
using System.Collections.Generic;
using FeedbackAPI.Models;
using FeedbackAPI.DataAccessService;

namespace FeedbackAPI.Controllers
{
	public class FeedbackFormAPI : Controller
	{
	public IActionResult Index()
	{
	return View();
	}
		/// <summary>
		/// Saves a record to the FeedbackForm table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackFormInsert")]
		public  IActionResult FeedbackFormInsert([FromBody] FeedbackForm feedbackForm)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@EmployeeID", feedbackForm.EmployeeID == 0 ? SqlInt32.Null : feedbackForm.EmployeeID ),
				new SqlParameter("@RelatedTo", feedbackForm.RelatedTo),
				new SqlParameter("@EventDatenDetail", feedbackForm.EventDatenDetail),
				new SqlParameter("@Signature", feedbackForm.Signature),
				new SqlParameter("@QRLink", feedbackForm.QRLink),
				new SqlParameter("@DateAdded", feedbackForm.DateAdded == DateTime.MinValue ? SqlDateTime.Null : feedbackForm.DateAdded ),
				new SqlParameter("@DateModified", feedbackForm.DateModified == DateTime.MinValue ? SqlDateTime.Null : feedbackForm.DateModified ),
				new SqlParameter("@UpdatedByUser", feedbackForm.UpdatedByUser)
			};

			feedbackForm.FeedbackFormID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "FeedbackFormInsert", parameters));
			return Ok(new {FeedbackFormID=feedbackForm.FeedbackFormID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Updates a record in the FeedbackForm table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackFormUpdate")]
		public  IActionResult FeedbackFormUpdate([FromBody] FeedbackForm feedbackForm)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackFormID", feedbackForm.FeedbackFormID == 0 ? SqlInt32.Null : feedbackForm.FeedbackFormID ),
				new SqlParameter("@EmployeeID", feedbackForm.EmployeeID == 0 ? SqlInt32.Null : feedbackForm.EmployeeID ),
				new SqlParameter("@RelatedTo", feedbackForm.RelatedTo),
				new SqlParameter("@EventDatenDetail", feedbackForm.EventDatenDetail),
				new SqlParameter("@Signature", feedbackForm.Signature),
				new SqlParameter("@QRLink", feedbackForm.QRLink),
				new SqlParameter("@DateAdded", feedbackForm.DateAdded == DateTime.MinValue ? SqlDateTime.Null : feedbackForm.DateAdded ),
				new SqlParameter("@DateModified", feedbackForm.DateModified == DateTime.MinValue ? SqlDateTime.Null : feedbackForm.DateModified ),
				new SqlParameter("@UpdatedByUser", feedbackForm.UpdatedByUser)
			};

			 var FeedbackFormID = Convert.ToInt32(DataAccess.ExecuteNonQuery(CommandType.StoredProcedure, "FeedbackFormUpdate", parameters));
			return Ok(new {FeedbackFormID =FeedbackFormID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Deletes a record from the FeedbackForm table by its primary key.
		/// </summary>
	[HttpPost]
	[Route("FeedbackFormDelete")]
		public  IActionResult FeedbackFormDelete(int feedbackFormID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackFormID", feedbackFormID)

			};

			 var feedbackFormDeletedID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "FeedbackFormDelete", parameters));
			return Ok(new {FeedbackFormID =feedbackFormDeletedID});
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the FeedbackForm table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackFormSelect")]
		public IActionResult FeedbackFormSelect(int feedbackFormID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackFormID", feedbackFormID)
,
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "FeedbackFormSelect", parameters))
			{
				List<FeedbackForm> FeedbackFormList = new List<FeedbackForm>();
				while (dataReader.Read())
				{
					FeedbackForm FeedbackForm = MakeFeedbackForm(dataReader);
					FeedbackFormList.Add(FeedbackForm);
				}

				return  Ok(new {FeedbackFormList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the FeedbackForm table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackFormSelectAll")]
		public IActionResult FeedbackFormSelectAll(){
		try
		{
			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "FeedbackFormSelectAll", null))
			{
				List<FeedbackForm> FeedbackFormList = new List<FeedbackForm>();
				while (dataReader.Read())
				{
					FeedbackForm FeedbackForm = MakeFeedbackForm(dataReader);
					FeedbackFormList.Add(FeedbackForm);
				}

				return  Ok(new {FeedbackFormList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all records from the FeedbackForm table by a foreign key.
		/// </summary>
	[HttpPost]
	[Route("FeedbackFormSelectAllByEmployeeID")]
		public  IActionResult FeedbackFormSelectAllByEmployeeID(int employeeID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@EmployeeID", employeeID)

			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "FeedbackFormSelectAllByEmployeeID", parameters))
			{
				List<FeedbackForm> FeedbackFormList = new List<FeedbackForm>();
				while (dataReader.Read())
				{
					FeedbackForm FeedbackForm = MakeFeedbackForm(dataReader);
					FeedbackFormList.Add(FeedbackForm);
				}

				return  Ok(new {FeedbackFormList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all query records from the FeedbackForm table by a ak=ll query.
		/// </summary>
	[HttpPost]
	[Route("FeedbackFormSelectAllByQuery")]
		public  IActionResult FeedbackFormSelectAllByQuery(string Query,string OrderByColumns)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@Query", Query),
				new SqlParameter("@OrderByColumns", OrderByColumns)
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "FeedbackFormSelectAllByQuery", parameters))
			{
				List<FeedbackForm> FeedbackFormList = new List<FeedbackForm>();
				while (dataReader.Read())
				{
					FeedbackForm FeedbackForm = MakeFeedbackForm(dataReader);
					FeedbackFormList.Add(FeedbackForm);
				}

				return  Ok(new {FeedbackFormList});
			}
			}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Creates a new instance of the FeedbackForm class and populates it with data from the specified SqlDataReader.
		/// </summary>
		public  FeedbackForm MakeFeedbackForm(SqlDataReader dataReader)
		{
			FeedbackForm feedbackForm = new FeedbackForm();
			feedbackForm.FeedbackFormID = DataAccess.GetInt32(dataReader, "FeedbackFormID", 0);
			feedbackForm.EmployeeID = DataAccess.GetInt32(dataReader, "EmployeeID", 0);
			feedbackForm.RelatedTo = DataAccess.GetString(dataReader, "RelatedTo", String.Empty);
			feedbackForm.EventDatenDetail = DataAccess.GetString(dataReader, "EventDatenDetail", String.Empty);
			feedbackForm.Signature = DataAccess.GetString(dataReader, "Signature", String.Empty);
			feedbackForm.QRLink = DataAccess.GetString(dataReader, "QRLink", String.Empty);
			feedbackForm.DateAdded = DataAccess.GetDateTime(dataReader, "DateAdded", DateTime.MinValue);
			feedbackForm.DateModified = DataAccess.GetDateTime(dataReader, "DateModified", DateTime.MinValue);
			feedbackForm.UpdatedByUser = DataAccess.GetString(dataReader, "UpdatedByUser", String.Empty);

			return feedbackForm;
		}

	}
	}
