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
	public class FeedbackQuestionAPI : Controller
	{
	public IActionResult Index()
	{
	return View();
	}
		/// <summary>
		/// Saves a record to the FeedbackQuestion table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackQuestionInsert")]
		public  IActionResult FeedbackQuestionInsert([FromBody] FeedbackQuestion feedbackQuestion)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackFormID", feedbackQuestion.FeedbackFormID == 0 ? SqlInt32.Null : feedbackQuestion.FeedbackFormID ),
				new SqlParameter("@QuestionText", feedbackQuestion.QuestionText),
				new SqlParameter("@QuestionType", feedbackQuestion.QuestionType),
				new SqlParameter("@Options", feedbackQuestion.Options),
				new SqlParameter("@IsRequired", feedbackQuestion.IsRequired),
				new SqlParameter("@DisplayOrder", feedbackQuestion.DisplayOrder == 0 ? SqlInt32.Null : feedbackQuestion.DisplayOrder ),
				new SqlParameter("@IsActive", feedbackQuestion.IsActive),
				new SqlParameter("@DateAdded", feedbackQuestion.DateAdded == DateTime.MinValue ? SqlDateTime.Null : feedbackQuestion.DateAdded ),
				new SqlParameter("@DateModified", feedbackQuestion.DateModified == DateTime.MinValue ? SqlDateTime.Null : feedbackQuestion.DateModified ),
				new SqlParameter("@UpdatedByUser", feedbackQuestion.UpdatedByUser)
			};

			feedbackQuestion.FeedbackQuestionID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "FeedbackQuestionInsert", parameters));
			return Ok(new {FeedbackQuestionID=feedbackQuestion.FeedbackQuestionID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Updates a record in the FeedbackQuestion table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackQuestionUpdate")]
		public  IActionResult FeedbackQuestionUpdate([FromBody] FeedbackQuestion feedbackQuestion)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackQuestionID", feedbackQuestion.FeedbackQuestionID == 0 ? SqlInt32.Null : feedbackQuestion.FeedbackQuestionID ),
				new SqlParameter("@FeedbackFormID", feedbackQuestion.FeedbackFormID == 0 ? SqlInt32.Null : feedbackQuestion.FeedbackFormID ),
				new SqlParameter("@QuestionText", feedbackQuestion.QuestionText),
				new SqlParameter("@QuestionType", feedbackQuestion.QuestionType),
				new SqlParameter("@Options", feedbackQuestion.Options),
				new SqlParameter("@IsRequired", feedbackQuestion.IsRequired),
				new SqlParameter("@DisplayOrder", feedbackQuestion.DisplayOrder == 0 ? SqlInt32.Null : feedbackQuestion.DisplayOrder ),
				new SqlParameter("@IsActive", feedbackQuestion.IsActive),
				new SqlParameter("@DateAdded", feedbackQuestion.DateAdded == DateTime.MinValue ? SqlDateTime.Null : feedbackQuestion.DateAdded ),
				new SqlParameter("@DateModified", feedbackQuestion.DateModified == DateTime.MinValue ? SqlDateTime.Null : feedbackQuestion.DateModified ),
				new SqlParameter("@UpdatedByUser", feedbackQuestion.UpdatedByUser)
			};

			 var FeedbackQuestionID = Convert.ToInt32(DataAccess.ExecuteNonQuery(CommandType.StoredProcedure, "FeedbackQuestionUpdate", parameters));
			return Ok(new {FeedbackQuestionID =FeedbackQuestionID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Deletes a record from the FeedbackQuestion table by its primary key.
		/// </summary>
	[HttpPost]
	[Route("FeedbackQuestionDelete")]
		public  IActionResult FeedbackQuestionDelete(int feedbackQuestionID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackQuestionID", feedbackQuestionID)

			};

			 var feedbackQuestionDeletedID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "FeedbackQuestionDelete", parameters));
			return Ok(new {FeedbackQuestionID =feedbackQuestionDeletedID});
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the FeedbackQuestion table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackQuestionSelect")]
		public IActionResult FeedbackQuestionSelect(int feedbackQuestionID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackQuestionID", feedbackQuestionID)
,
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "FeedbackQuestionSelect", parameters))
			{
				List<FeedbackQuestion> FeedbackQuestionList = new List<FeedbackQuestion>();
				while (dataReader.Read())
				{
					FeedbackQuestion FeedbackQuestion = MakeFeedbackQuestion(dataReader);
					FeedbackQuestionList.Add(FeedbackQuestion);
				}

				return  Ok(new {FeedbackQuestionList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the FeedbackQuestion table.
		/// </summary>
	[HttpPost]
	[Route("FeedbackQuestionSelectAll")]
		public IActionResult FeedbackQuestionSelectAll(){
		try
		{
			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "FeedbackQuestionSelectAll", null))
			{
				List<FeedbackQuestion> FeedbackQuestionList = new List<FeedbackQuestion>();
				while (dataReader.Read())
				{
					FeedbackQuestion FeedbackQuestion = MakeFeedbackQuestion(dataReader);
					FeedbackQuestionList.Add(FeedbackQuestion);
				}

				return  Ok(new {FeedbackQuestionList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all records from the FeedbackQuestion table by a foreign key.
		/// </summary>
	[HttpPost]
	[Route("FeedbackQuestionSelectAllByFeedbackFormID")]
		public  IActionResult FeedbackQuestionSelectAllByFeedbackFormID(int feedbackFormID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@FeedbackFormID", feedbackFormID)

			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "FeedbackQuestionSelectAllByFeedbackFormID", parameters))
			{
				List<FeedbackQuestion> FeedbackQuestionList = new List<FeedbackQuestion>();
				while (dataReader.Read())
				{
					FeedbackQuestion FeedbackQuestion = MakeFeedbackQuestion(dataReader);
					FeedbackQuestionList.Add(FeedbackQuestion);
				}

				return  Ok(new {FeedbackQuestionList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all query records from the FeedbackQuestion table by a ak=ll query.
		/// </summary>
	[HttpPost]
	[Route("FeedbackQuestionSelectAllByQuery")]
		public  IActionResult FeedbackQuestionSelectAllByQuery(string Query,string OrderByColumns)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@Query", Query),
				new SqlParameter("@OrderByColumns", OrderByColumns)
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "FeedbackQuestionSelectAllByQuery", parameters))
			{
				List<FeedbackQuestion> FeedbackQuestionList = new List<FeedbackQuestion>();
				while (dataReader.Read())
				{
					FeedbackQuestion FeedbackQuestion = MakeFeedbackQuestion(dataReader);
					FeedbackQuestionList.Add(FeedbackQuestion);
				}

				return  Ok(new {FeedbackQuestionList});
			}
			}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Creates a new instance of the FeedbackQuestion class and populates it with data from the specified SqlDataReader.
		/// </summary>
		public  FeedbackQuestion MakeFeedbackQuestion(SqlDataReader dataReader)
		{
			FeedbackQuestion feedbackQuestion = new FeedbackQuestion();
			feedbackQuestion.FeedbackQuestionID = DataAccess.GetInt32(dataReader, "FeedbackQuestionID", 0);
			feedbackQuestion.FeedbackFormID = DataAccess.GetInt32(dataReader, "FeedbackFormID", 0);
			feedbackQuestion.QuestionText = DataAccess.GetString(dataReader, "QuestionText", String.Empty);
			feedbackQuestion.QuestionType = DataAccess.GetString(dataReader, "QuestionType", String.Empty);
			feedbackQuestion.Options = DataAccess.GetString(dataReader, "Options", String.Empty);
			feedbackQuestion.IsRequired = DataAccess.GetBoolean(dataReader, "IsRequired", false);
			feedbackQuestion.DisplayOrder = DataAccess.GetInt32(dataReader, "DisplayOrder", 0);
			feedbackQuestion.IsActive = DataAccess.GetBoolean(dataReader, "IsActive", false);
			feedbackQuestion.DateAdded = DataAccess.GetDateTime(dataReader, "DateAdded", DateTime.MinValue);
			feedbackQuestion.DateModified = DataAccess.GetDateTime(dataReader, "DateModified", DateTime.MinValue);
			feedbackQuestion.UpdatedByUser = DataAccess.GetString(dataReader, "UpdatedByUser", String.Empty);

			return feedbackQuestion;
		}

	}
	}
