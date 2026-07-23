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
	public class FeedbackAnswerResponseAPI : Controller
	{
	public IActionResult Index()
	{
	return View();
	}
		/// <summary>
		/// Saves a record to the FeedbackAnswerResponse table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackAnswerResponseInsert")]
		public  IActionResult FeedbackAnswerResponseInsert([FromBody] FeedbackAnswerResponse feedbackAnswerResponse)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackResponseID", feedbackAnswerResponse.FeedbackResponseID == 0 ? SqlInt32.Null : feedbackAnswerResponse.FeedbackResponseID ),
				new SqlParameter("@FeedbackQuestionID", feedbackAnswerResponse.FeedbackQuestionID == 0 ? SqlInt32.Null : feedbackAnswerResponse.FeedbackQuestionID ),
				new SqlParameter("@AnswerText", feedbackAnswerResponse.AnswerText),
				new SqlParameter("@AnswerRating", feedbackAnswerResponse.AnswerRating == 0 ? SqlInt32.Null : feedbackAnswerResponse.AnswerRating ),
				new SqlParameter("@DateAdded", feedbackAnswerResponse.DateAdded == DateTime.MinValue ? SqlDateTime.Null : feedbackAnswerResponse.DateAdded ),
				new SqlParameter("@DateModified", feedbackAnswerResponse.DateModified == DateTime.MinValue ? SqlDateTime.Null : feedbackAnswerResponse.DateModified ),
				new SqlParameter("@UpdatedByUser", feedbackAnswerResponse.UpdatedByUser)
			};

			feedbackAnswerResponse.FeedbackAnswerResponseID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "FeedbackAnswerResponseInsert", parameters));
			return Ok(new {FeedbackAnswerResponseID=feedbackAnswerResponse.FeedbackAnswerResponseID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Updates a record in the FeedbackAnswerResponse table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackAnswerResponseUpdate")]
		public  IActionResult FeedbackAnswerResponseUpdate([FromBody] FeedbackAnswerResponse feedbackAnswerResponse)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackAnswerResponseID", feedbackAnswerResponse.FeedbackAnswerResponseID == 0 ? SqlInt32.Null : feedbackAnswerResponse.FeedbackAnswerResponseID ),
				new SqlParameter("@FeedbackResponseID", feedbackAnswerResponse.FeedbackResponseID == 0 ? SqlInt32.Null : feedbackAnswerResponse.FeedbackResponseID ),
				new SqlParameter("@FeedbackQuestionID", feedbackAnswerResponse.FeedbackQuestionID == 0 ? SqlInt32.Null : feedbackAnswerResponse.FeedbackQuestionID ),
				new SqlParameter("@AnswerText", feedbackAnswerResponse.AnswerText),
				new SqlParameter("@AnswerRating", feedbackAnswerResponse.AnswerRating == 0 ? SqlInt32.Null : feedbackAnswerResponse.AnswerRating ),
				new SqlParameter("@DateAdded", feedbackAnswerResponse.DateAdded == DateTime.MinValue ? SqlDateTime.Null : feedbackAnswerResponse.DateAdded ),
				new SqlParameter("@DateModified", feedbackAnswerResponse.DateModified == DateTime.MinValue ? SqlDateTime.Null : feedbackAnswerResponse.DateModified ),
				new SqlParameter("@UpdatedByUser", feedbackAnswerResponse.UpdatedByUser)
			};

			 var FeedbackAnswerResponseID = Convert.ToInt32(DataAccess.ExecuteNonQuery(CommandType.StoredProcedure, "FeedbackAnswerResponseUpdate", parameters));
			return Ok(new {FeedbackAnswerResponseID =FeedbackAnswerResponseID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Deletes a record from the FeedbackAnswerResponse table by its primary key.
		/// </summary>
	[HttpPost]
	[Route("FeedbackAnswerResponseDelete")]
		public  IActionResult FeedbackAnswerResponseDelete(int feedbackAnswerResponseID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackAnswerResponseID", feedbackAnswerResponseID)

			};

			 var feedbackAnswerResponseDeletedID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "FeedbackAnswerResponseDelete", parameters));
			return Ok(new {FeedbackAnswerResponseID =feedbackAnswerResponseDeletedID});
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the FeedbackAnswerResponse table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackAnswerResponseSelect")]
		public IActionResult FeedbackAnswerResponseSelect(int feedbackAnswerResponseID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackAnswerResponseID", feedbackAnswerResponseID)
,
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "FeedbackAnswerResponseSelect", parameters))
			{
				List<FeedbackAnswerResponse> FeedbackAnswerResponseList = new List<FeedbackAnswerResponse>();
				while (dataReader.Read())
				{
					FeedbackAnswerResponse FeedbackAnswerResponse = MakeFeedbackAnswerResponse(dataReader);
					FeedbackAnswerResponseList.Add(FeedbackAnswerResponse);
				}

				return  Ok(new {FeedbackAnswerResponseList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the FeedbackAnswerResponse table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackAnswerResponseSelectAll")]
		public IActionResult FeedbackAnswerResponseSelectAll(){
		try
		{
			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "FeedbackAnswerResponseSelectAll", null))
			{
				List<FeedbackAnswerResponse> FeedbackAnswerResponseList = new List<FeedbackAnswerResponse>();
				while (dataReader.Read())
				{
					FeedbackAnswerResponse FeedbackAnswerResponse = MakeFeedbackAnswerResponse(dataReader);
					FeedbackAnswerResponseList.Add(FeedbackAnswerResponse);
				}

				return  Ok(new {FeedbackAnswerResponseList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all records from the FeedbackAnswerResponse table by a foreign key.
		/// </summary>
	[HttpPost]
	[Route("FeedbackAnswerResponseSelectAllByFeedbackQuestionID")]
		public  IActionResult FeedbackAnswerResponseSelectAllByFeedbackQuestionID(int feedbackQuestionID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackQuestionID", feedbackQuestionID)

			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "FeedbackAnswerResponseSelectAllByFeedbackQuestionID", parameters))
			{
				List<FeedbackAnswerResponse> FeedbackAnswerResponseList = new List<FeedbackAnswerResponse>();
				while (dataReader.Read())
				{
					FeedbackAnswerResponse FeedbackAnswerResponse = MakeFeedbackAnswerResponse(dataReader);
					FeedbackAnswerResponseList.Add(FeedbackAnswerResponse);
				}

				return  Ok(new {FeedbackAnswerResponseList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all records from the FeedbackAnswerResponse table by a foreign key.
		/// </summary>
	[HttpPost]
	[Route("FeedbackAnswerResponseSelectAllByFeedbackResponseID")]
		public  IActionResult FeedbackAnswerResponseSelectAllByFeedbackResponseID(int feedbackResponseID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackResponseID", feedbackResponseID)

			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "FeedbackAnswerResponseSelectAllByFeedbackResponseID", parameters))
			{
				List<FeedbackAnswerResponse> FeedbackAnswerResponseList = new List<FeedbackAnswerResponse>();
				while (dataReader.Read())
				{
					FeedbackAnswerResponse FeedbackAnswerResponse = MakeFeedbackAnswerResponse(dataReader);
					FeedbackAnswerResponseList.Add(FeedbackAnswerResponse);
				}

				return  Ok(new {FeedbackAnswerResponseList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all query records from the FeedbackAnswerResponse table by a ak=ll query.
		/// </summary>
	[HttpPost]
	[Route("FeedbackAnswerResponseSelectAllByQuery")]
		public  IActionResult FeedbackAnswerResponseSelectAllByQuery(string Query,string OrderByColumns)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@Query", Query),
				new SqlParameter("@OrderByColumns", OrderByColumns)
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "FeedbackAnswerResponseSelectAllByQuery", parameters))
			{
				List<FeedbackAnswerResponse> FeedbackAnswerResponseList = new List<FeedbackAnswerResponse>();
				while (dataReader.Read())
				{
					FeedbackAnswerResponse FeedbackAnswerResponse = MakeFeedbackAnswerResponse(dataReader);
					FeedbackAnswerResponseList.Add(FeedbackAnswerResponse);
				}

				return  Ok(new {FeedbackAnswerResponseList});
			}
			}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Creates a new instance of the FeedbackAnswerResponse class and populates it with data from the specified SqlDataReader.
		/// </summary>
		public  FeedbackAnswerResponse MakeFeedbackAnswerResponse(SqlDataReader dataReader)
		{
			FeedbackAnswerResponse feedbackAnswerResponse = new FeedbackAnswerResponse();
			feedbackAnswerResponse.FeedbackAnswerResponseID = DataAccess.GetInt32(dataReader, "FeedbackAnswerResponseID", 0);
			feedbackAnswerResponse.FeedbackResponseID = DataAccess.GetInt32(dataReader, "FeedbackResponseID", 0);
			feedbackAnswerResponse.FeedbackQuestionID = DataAccess.GetInt32(dataReader, "FeedbackQuestionID", 0);
			feedbackAnswerResponse.AnswerText = DataAccess.GetString(dataReader, "AnswerText", String.Empty);
			feedbackAnswerResponse.AnswerRating = DataAccess.GetInt32(dataReader, "AnswerRating", 0);
			feedbackAnswerResponse.DateAdded = DataAccess.GetDateTime(dataReader, "DateAdded", DateTime.MinValue);
			feedbackAnswerResponse.DateModified = DataAccess.GetDateTime(dataReader, "DateModified", DateTime.MinValue);
			feedbackAnswerResponse.UpdatedByUser = DataAccess.GetString(dataReader, "UpdatedByUser", String.Empty);

			return feedbackAnswerResponse;
		}

	}
	}
