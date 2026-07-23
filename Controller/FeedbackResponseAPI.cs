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
	public class FeedbackResponseAPI : Controller
	{
	public IActionResult Index()
	{
	return View();
	}
		/// <summary>
		/// Saves a record to the FeedbackResponse table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackResponseInsert")]
		public  IActionResult FeedbackResponseInsert([FromBody] FeedbackResponse feedbackResponse)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackFromID", feedbackResponse.FeedbackFromID == 0 ? SqlInt32.Null : feedbackResponse.FeedbackFromID ),
				new SqlParameter("@Name", feedbackResponse.Name),
				new SqlParameter("@Email", feedbackResponse.Email),
				new SqlParameter("@Phone", feedbackResponse.Phone),
				new SqlParameter("@Organization", feedbackResponse.Organization),
				new SqlParameter("@EventDatenDetail", feedbackResponse.EventDatenDetail),
				new SqlParameter("@UserComment", feedbackResponse.UserComment),
				new SqlParameter("@Rating", feedbackResponse.Rating == 0 ? SqlInt32.Null : feedbackResponse.Rating ),
				new SqlParameter("@DateAdded", feedbackResponse.DateAdded == DateTime.MinValue ? SqlDateTime.Null : feedbackResponse.DateAdded ),
				new SqlParameter("@DateModified", feedbackResponse.DateModified == DateTime.MinValue ? SqlDateTime.Null : feedbackResponse.DateModified ),
				new SqlParameter("@UpdatedByUser", feedbackResponse.UpdatedByUser)
			};

			feedbackResponse.FeedbackResponseID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "FeedbackResponseInsert", parameters));
			return Ok(new {FeedbackResponseID=feedbackResponse.FeedbackResponseID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Updates a record in the FeedbackResponse table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackResponseUpdate")]
		public  IActionResult FeedbackResponseUpdate([FromBody] FeedbackResponse feedbackResponse)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackResponseID", feedbackResponse.FeedbackResponseID == 0 ? SqlInt32.Null : feedbackResponse.FeedbackResponseID ),
				new SqlParameter("@FeedbackFromID", feedbackResponse.FeedbackFromID == 0 ? SqlInt32.Null : feedbackResponse.FeedbackFromID ),
				new SqlParameter("@Name", feedbackResponse.Name),
				new SqlParameter("@Email", feedbackResponse.Email),
				new SqlParameter("@Phone", feedbackResponse.Phone),
				new SqlParameter("@Organization", feedbackResponse.Organization),
				new SqlParameter("@EventDatenDetail", feedbackResponse.EventDatenDetail),
				new SqlParameter("@UserComment", feedbackResponse.UserComment),
				new SqlParameter("@Rating", feedbackResponse.Rating == 0 ? SqlInt32.Null : feedbackResponse.Rating ),
				new SqlParameter("@DateAdded", feedbackResponse.DateAdded == DateTime.MinValue ? SqlDateTime.Null : feedbackResponse.DateAdded ),
				new SqlParameter("@DateModified", feedbackResponse.DateModified == DateTime.MinValue ? SqlDateTime.Null : feedbackResponse.DateModified ),
				new SqlParameter("@UpdatedByUser", feedbackResponse.UpdatedByUser)
			};

			 var FeedbackResponseID = Convert.ToInt32(DataAccess.ExecuteNonQuery(CommandType.StoredProcedure, "FeedbackResponseUpdate", parameters));
			return Ok(new {FeedbackResponseID =FeedbackResponseID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Deletes a record from the FeedbackResponse table by its primary key.
		/// </summary>
	[HttpPost]
	[Route("FeedbackResponseDelete")]
		public  IActionResult FeedbackResponseDelete(int feedbackResponseID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackResponseID", feedbackResponseID)

			};

			 var feedbackResponseDeletedID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "FeedbackResponseDelete", parameters));
			return Ok(new {FeedbackResponseID =feedbackResponseDeletedID});
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the FeedbackResponse table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackResponseSelect")]
		public IActionResult FeedbackResponseSelect(int feedbackResponseID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackResponseID", feedbackResponseID)
,
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "FeedbackResponseSelect", parameters))
			{
				List<FeedbackResponse> FeedbackResponseList = new List<FeedbackResponse>();
				while (dataReader.Read())
				{
					FeedbackResponse FeedbackResponse = MakeFeedbackResponse(dataReader);
					FeedbackResponseList.Add(FeedbackResponse);
				}

				return  Ok(new {FeedbackResponseList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the FeedbackResponse table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackResponseSelectAll")]
		public IActionResult FeedbackResponseSelectAll(){
		try
		{
			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "FeedbackResponseSelectAll", null))
			{
				List<FeedbackResponse> FeedbackResponseList = new List<FeedbackResponse>();
				while (dataReader.Read())
				{
					FeedbackResponse FeedbackResponse = MakeFeedbackResponse(dataReader);
					FeedbackResponseList.Add(FeedbackResponse);
				}

				return  Ok(new {FeedbackResponseList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all query records from the FeedbackResponse table by a ak=ll query.
		/// </summary>
	[HttpPost]
	[Route("FeedbackResponseSelectAllByQuery")]
		public  IActionResult FeedbackResponseSelectAllByQuery(string Query,string OrderByColumns)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@Query", Query),
				new SqlParameter("@OrderByColumns", OrderByColumns)
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "FeedbackResponseSelectAllByQuery", parameters))
			{
				List<FeedbackResponse> FeedbackResponseList = new List<FeedbackResponse>();
				while (dataReader.Read())
				{
					FeedbackResponse FeedbackResponse = MakeFeedbackResponse(dataReader);
					FeedbackResponseList.Add(FeedbackResponse);
				}

				return  Ok(new {FeedbackResponseList});
			}
			}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Creates a new instance of the FeedbackResponse class and populates it with data from the specified SqlDataReader.
		/// </summary>
		public  FeedbackResponse MakeFeedbackResponse(SqlDataReader dataReader)
		{
			FeedbackResponse feedbackResponse = new FeedbackResponse();
			feedbackResponse.FeedbackResponseID = DataAccess.GetInt32(dataReader, "FeedbackResponseID", 0);
			feedbackResponse.FeedbackFromID = DataAccess.GetInt32(dataReader, "FeedbackFromID", 0);
			feedbackResponse.Name = DataAccess.GetString(dataReader, "Name", String.Empty);
			feedbackResponse.Email = DataAccess.GetString(dataReader, "Email", String.Empty);
			feedbackResponse.Phone = DataAccess.GetString(dataReader, "Phone", String.Empty);
			feedbackResponse.Organization = DataAccess.GetString(dataReader, "Organization", String.Empty);
			feedbackResponse.EventDatenDetail = DataAccess.GetString(dataReader, "EventDatenDetail", String.Empty);
			feedbackResponse.UserComment = DataAccess.GetString(dataReader, "UserComment", String.Empty);
			feedbackResponse.Rating = DataAccess.GetInt32(dataReader, "Rating", 0);
			feedbackResponse.DateAdded = DataAccess.GetDateTime(dataReader, "DateAdded", DateTime.MinValue);
			feedbackResponse.DateModified = DataAccess.GetDateTime(dataReader, "DateModified", DateTime.MinValue);
			feedbackResponse.UpdatedByUser = DataAccess.GetString(dataReader, "UpdatedByUser", String.Empty);

			return feedbackResponse;
		}

	}
	}
