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
	public class TicketResponseAPI : Controller
	{
	public IActionResult Index()
	{
	return View();
	}
		/// <summary>
		/// Saves a record to the TicketResponse table.
		/// </summary>
	[HttpPost]
	[Route("TicketResponseInsert")]
		public  IActionResult TicketResponseInsert([FromBody] TicketResponse ticketResponse)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@TicketID", ticketResponse.TicketID == 0 ? SqlInt32.Null : ticketResponse.TicketID ),
				new SqlParameter("@ResponseType", ticketResponse.ResponseType),
				new SqlParameter("@EmployeeID", ticketResponse.EmployeeID == 0 ? SqlInt32.Null : ticketResponse.EmployeeID ),
				new SqlParameter("@Description", ticketResponse.Description),
				new SqlParameter("@Attachment", ticketResponse.Attachment),
				new SqlParameter("@NotificationEmails", ticketResponse.NotificationEmails),
				new SqlParameter("@Signature", ticketResponse.Signature),
				new SqlParameter("@DateAdded", ticketResponse.DateAdded == DateTime.MinValue ? SqlDateTime.Null : ticketResponse.DateAdded ),
				new SqlParameter("@DateModified", ticketResponse.DateModified == DateTime.MinValue ? SqlDateTime.Null : ticketResponse.DateModified ),
				new SqlParameter("@UpdatedByUser", ticketResponse.UpdatedByUser)
			};

			ticketResponse.TicketResponseID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "TicketResponseInsert", parameters));
			return Ok(new {TicketResponseID=ticketResponse.TicketResponseID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Updates a record in the TicketResponse table.
		/// </summary>
	[HttpPost]
	[Route("TicketResponseUpdate")]
		public  IActionResult TicketResponseUpdate([FromBody] TicketResponse ticketResponse)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@TicketResponseID", ticketResponse.TicketResponseID == 0 ? SqlInt32.Null : ticketResponse.TicketResponseID ),
				new SqlParameter("@TicketID", ticketResponse.TicketID == 0 ? SqlInt32.Null : ticketResponse.TicketID ),
				new SqlParameter("@ResponseType", ticketResponse.ResponseType),
				new SqlParameter("@EmployeeID", ticketResponse.EmployeeID == 0 ? SqlInt32.Null : ticketResponse.EmployeeID ),
				new SqlParameter("@Description", ticketResponse.Description),
				new SqlParameter("@Attachment", ticketResponse.Attachment),
				new SqlParameter("@NotificationEmails", ticketResponse.NotificationEmails),
				new SqlParameter("@Signature", ticketResponse.Signature),
				new SqlParameter("@DateAdded", ticketResponse.DateAdded == DateTime.MinValue ? SqlDateTime.Null : ticketResponse.DateAdded ),
				new SqlParameter("@DateModified", ticketResponse.DateModified == DateTime.MinValue ? SqlDateTime.Null : ticketResponse.DateModified ),
				new SqlParameter("@UpdatedByUser", ticketResponse.UpdatedByUser)
			};

			 var TicketResponseID = Convert.ToInt32(DataAccess.ExecuteNonQuery(CommandType.StoredProcedure, "TicketResponseUpdate", parameters));
			return Ok(new {TicketResponseID =TicketResponseID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Deletes a record from the TicketResponse table by its primary key.
		/// </summary>
	[HttpPost]
	[Route("TicketResponseDelete")]
		public  IActionResult TicketResponseDelete(int ticketResponseID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@TicketResponseID", ticketResponseID)

			};

			 var ticketResponseDeletedID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "TicketResponseDelete", parameters));
			return Ok(new {TicketResponseID =ticketResponseDeletedID});
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the TicketResponse table.
		/// </summary>
	[HttpPost]
	[Route("TicketResponseSelect")]
		public IActionResult TicketResponseSelect(int ticketResponseID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@TicketResponseID", ticketResponseID)
,
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "TicketResponseSelect", parameters))
			{
				List<TicketResponse> TicketResponseList = new List<TicketResponse>();
				while (dataReader.Read())
				{
					TicketResponse TicketResponse = MakeTicketResponse(dataReader);
					TicketResponseList.Add(TicketResponse);
				}

				return  Ok(new {TicketResponseList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the TicketResponse table.
		/// </summary>
	[HttpPost]
	[Route("TicketResponseSelectAll")]
		public IActionResult TicketResponseSelectAll(){
		try
		{
			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "TicketResponseSelectAll", null))
			{
				List<TicketResponse> TicketResponseList = new List<TicketResponse>();
				while (dataReader.Read())
				{
					TicketResponse TicketResponse = MakeTicketResponse(dataReader);
					TicketResponseList.Add(TicketResponse);
				}

				return  Ok(new {TicketResponseList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all records from the TicketResponse table by a foreign key.
		/// </summary>
	[HttpPost]
	[Route("TicketResponseSelectAllByEmployeeID")]
		public  IActionResult TicketResponseSelectAllByEmployeeID(int employeeID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@EmployeeID", employeeID)

			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "TicketResponseSelectAllByEmployeeID", parameters))
			{
				List<TicketResponse> TicketResponseList = new List<TicketResponse>();
				while (dataReader.Read())
				{
					TicketResponse TicketResponse = MakeTicketResponse(dataReader);
					TicketResponseList.Add(TicketResponse);
				}

				return  Ok(new {TicketResponseList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all records from the TicketResponse table by a foreign key.
		/// </summary>
	[HttpPost]
	[Route("TicketResponseSelectAllByTicketID")]
		public  IActionResult TicketResponseSelectAllByTicketID(int ticketID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@TicketID", ticketID)

			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "TicketResponseSelectAllByTicketID", parameters))
			{
				List<TicketResponse> TicketResponseList = new List<TicketResponse>();
				while (dataReader.Read())
				{
					TicketResponse TicketResponse = MakeTicketResponse(dataReader);
					TicketResponseList.Add(TicketResponse);
				}

				return  Ok(new {TicketResponseList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all query records from the TicketResponse table by a ak=ll query.
		/// </summary>
	[HttpPost]
	[Route("TicketResponseSelectAllByQuery")]
		public  IActionResult TicketResponseSelectAllByQuery(string Query,string OrderByColumns)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@Query", Query),
				new SqlParameter("@OrderByColumns", OrderByColumns)
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "TicketResponseSelectAllByQuery", parameters))
			{
				List<TicketResponse> TicketResponseList = new List<TicketResponse>();
				while (dataReader.Read())
				{
					TicketResponse TicketResponse = MakeTicketResponse(dataReader);
					TicketResponseList.Add(TicketResponse);
				}

				return  Ok(new {TicketResponseList});
			}
			}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Creates a new instance of the TicketResponse class and populates it with data from the specified SqlDataReader.
		/// </summary>
		public  TicketResponse MakeTicketResponse(SqlDataReader dataReader)
		{
			TicketResponse ticketResponse = new TicketResponse();
			ticketResponse.TicketResponseID = DataAccess.GetInt32(dataReader, "TicketResponseID", 0);
			ticketResponse.TicketID = DataAccess.GetInt32(dataReader, "TicketID", 0);
			ticketResponse.ResponseType = DataAccess.GetString(dataReader, "ResponseType", String.Empty);
			ticketResponse.EmployeeID = DataAccess.GetInt32(dataReader, "EmployeeID", 0);
			ticketResponse.Description = DataAccess.GetString(dataReader, "Description", String.Empty);
			ticketResponse.Attachment = DataAccess.GetString(dataReader, "Attachment", String.Empty);
			ticketResponse.NotificationEmails = DataAccess.GetString(dataReader, "NotificationEmails", String.Empty);
			ticketResponse.Signature = DataAccess.GetString(dataReader, "Signature", String.Empty);
			ticketResponse.DateAdded = DataAccess.GetDateTime(dataReader, "DateAdded", DateTime.MinValue);
			ticketResponse.DateModified = DataAccess.GetDateTime(dataReader, "DateModified", DateTime.MinValue);
			ticketResponse.UpdatedByUser = DataAccess.GetString(dataReader, "UpdatedByUser", String.Empty);

			return ticketResponse;
		}

	}
	}
