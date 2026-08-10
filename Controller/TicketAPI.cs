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
	public class TicketAPI : Controller
	{
	public IActionResult Index()
	{
	return View();
	}
		/// <summary>
		/// Saves a record to the Ticket table.
		/// </summary>
	[HttpPost]
	[Route("TicketInsert")]
		public  IActionResult TicketInsert([FromBody] Ticket ticket)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@OrganizationID", ticket.OrganizationID == 0 ? SqlInt32.Null : ticket.OrganizationID ),
				new SqlParameter("@TicketSequence", ticket.TicketSequence),
				new SqlParameter("@ContactID", ticket.ContactID == 0 ? SqlInt32.Null : ticket.ContactID ),
				new SqlParameter("@Email", ticket.Email),
				new SqlParameter("@Name", ticket.Name),
				new SqlParameter("@Subject", ticket.Subject),
				new SqlParameter("@Description", ticket.Description),
				new SqlParameter("@Attachment", ticket.Attachment),
				new SqlParameter("@AssignedToEmployeeID", ticket.AssignedToEmployeeID == 0 ? SqlInt32.Null : ticket.AssignedToEmployeeID ),
				new SqlParameter("@Status", ticket.Status),
				new SqlParameter("@Priority", ticket.Priority),
				new SqlParameter("@ManWorkingHours", ticket.ManWorkingHours),
				new SqlParameter("@PercentageCompleted", ticket.PercentageCompleted),
				new SqlParameter("@Type", ticket.Type),
				new SqlParameter("@Source", ticket.Source),
				new SqlParameter("@IsResolved", ticket.IsResolved),
				new SqlParameter("@IsClosed", ticket.IsClosed),
				new SqlParameter("@FirstResponseDue", ticket.FirstResponseDue),
				new SqlParameter("@ResolutionDue", ticket.ResolutionDue == DateTime.MinValue ? SqlDateTime.Null : ticket.ResolutionDue ),
				new SqlParameter("@Tags", ticket.Tags),
				new SqlParameter("@DateAdded", ticket.DateAdded == DateTime.MinValue ? SqlDateTime.Null : ticket.DateAdded ),
				new SqlParameter("@DateModified", ticket.DateModified == DateTime.MinValue ? SqlDateTime.Null : ticket.DateModified ),
				new SqlParameter("@UpdatedByUser", ticket.UpdatedByUser)
			};

			ticket.TicketID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "TicketInsert", parameters));
			return Ok(new {TicketID=ticket.TicketID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Updates a record in the Ticket table.
		/// </summary>
	[HttpPost]
	[Route("TicketUpdate")]
		public  IActionResult TicketUpdate([FromBody] Ticket ticket)
		{

		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@TicketID", ticket.TicketID == 0 ? SqlInt32.Null : ticket.TicketID ),
				new SqlParameter("@OrganizationID", ticket.OrganizationID == 0 ? SqlInt32.Null : ticket.OrganizationID ),
				new SqlParameter("@TicketSequence", ticket.TicketSequence),
				new SqlParameter("@ContactID", ticket.ContactID == 0 ? SqlInt32.Null : ticket.ContactID ),
				new SqlParameter("@Email", ticket.Email),
				new SqlParameter("@Name", ticket.Name),
				new SqlParameter("@Subject", ticket.Subject),
				new SqlParameter("@Description", ticket.Description),
				new SqlParameter("@Attachment", ticket.Attachment),
				new SqlParameter("@AssignedToEmployeeID", ticket.AssignedToEmployeeID == 0 ? SqlInt32.Null : ticket.AssignedToEmployeeID ),
				new SqlParameter("@Status", ticket.Status),
				new SqlParameter("@Priority", ticket.Priority),
				new SqlParameter("@ManWorkingHours", ticket.ManWorkingHours),
				new SqlParameter("@PercentageCompleted", ticket.PercentageCompleted),
				new SqlParameter("@Type", ticket.Type),
				new SqlParameter("@Source", ticket.Source),
				new SqlParameter("@IsResolved", ticket.IsResolved),
				new SqlParameter("@IsClosed", ticket.IsClosed),
				new SqlParameter("@FirstResponseDue", ticket.FirstResponseDue),
				new SqlParameter("@ResolutionDue", ticket.ResolutionDue == DateTime.MinValue ? SqlDateTime.Null : ticket.ResolutionDue ),
				new SqlParameter("@Tags", ticket.Tags),
				new SqlParameter("@DateAdded", ticket.DateAdded == DateTime.MinValue ? SqlDateTime.Null : ticket.DateAdded ),
				new SqlParameter("@DateModified", ticket.DateModified == DateTime.MinValue ? SqlDateTime.Null : ticket.DateModified ),
				new SqlParameter("@UpdatedByUser", ticket.UpdatedByUser)
			};

			 var TicketID = Convert.ToInt32(DataAccess.ExecuteNonQuery(CommandType.StoredProcedure, "TicketUpdate", parameters));
			return Ok(new {TicketID =TicketID});
}
catch (Exception ex)
{
 Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Deletes a record from the Ticket table by its primary key.
		/// </summary>
	[HttpPost]
	[Route("TicketDelete")]
		public  IActionResult TicketDelete(int ticketID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@TicketID", ticketID)

			};

			 var ticketDeletedID = Convert.ToInt32(DataAccess.ExecuteScalar(CommandType.StoredProcedure, "TicketDelete", parameters));
			return Ok(new {TicketID =ticketDeletedID});
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the Ticket table.
		/// </summary>
	[HttpPost]
	[Route("TicketSelect")]
		public IActionResult TicketSelect(int ticketID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@TicketID", ticketID)
,
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "TicketSelect", parameters))
			{
				List<Ticket> TicketList = new List<Ticket>();
				while (dataReader.Read())
				{
					Ticket Ticket = MakeTicket(dataReader);
					TicketList.Add(Ticket);
				}

				return  Ok(new {TicketList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects a single record from the Ticket table.
		/// </summary>
	[HttpPost]
	[Route("TicketSelectAll")]
		public IActionResult TicketSelectAll(){
		try
		{
			using (SqlDataReader dataReader = DataAccess.ExecuteReader(CommandType.StoredProcedure, "TicketSelectAll", null))
			{
				List<Ticket> TicketList = new List<Ticket>();
				while (dataReader.Read())
				{
					Ticket Ticket = MakeTicket(dataReader);
					TicketList.Add(Ticket);
				}

				return  Ok(new {TicketList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all records from the Ticket table by a foreign key.
		/// </summary>
	[HttpPost]
	[Route("TicketSelectAllByAssignedToEmployeeID")]
		public  IActionResult TicketSelectAllByAssignedToEmployeeID(int assignedToEmployeeID)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@AssignedToEmployeeID", assignedToEmployeeID)

			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "TicketSelectAllByAssignedToEmployeeID", parameters))
			{
				List<Ticket> TicketList = new List<Ticket>();
				while (dataReader.Read())
				{
					Ticket Ticket = MakeTicket(dataReader);
					TicketList.Add(Ticket);
				}

				return  Ok(new {TicketList});
			}
}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Selects all query records from the Ticket table by a ak=ll query.
		/// </summary>
	[HttpPost]
	[Route("TicketSelectAllByQuery")]
		public  IActionResult TicketSelectAllByQuery(string Query,string OrderByColumns)
		{
		try
		{
			SqlParameter[] parameters = new SqlParameter[]
			{
				new SqlParameter("@Query", Query),
				new SqlParameter("@OrderByColumns", OrderByColumns)
			};

			using (SqlDataReader dataReader = DataAccess.ExecuteReader( System.Data.CommandType.StoredProcedure, "TicketSelectAllByQuery", parameters))
			{
				List<Ticket> TicketList = new List<Ticket>();
				while (dataReader.Read())
				{
					Ticket Ticket = MakeTicket(dataReader);
					TicketList.Add(Ticket);
				}

				return  Ok(new {TicketList});
			}
			}
catch (Exception ex)
{
Helper.Logger.LogError(ex);
return StatusCode(500, $"Internal server error: { ex.Message}");
}
		}

		/// <summary>
		/// Creates a new instance of the Ticket class and populates it with data from the specified SqlDataReader.
		/// </summary>
		public  Ticket MakeTicket(SqlDataReader dataReader)
		{
			Ticket ticket = new Ticket();
			ticket.TicketID = DataAccess.GetInt32(dataReader, "TicketID", 0);
			ticket.OrganizationID = DataAccess.GetInt32(dataReader, "OrganizationID", 0);
			ticket.TicketSequence = DataAccess.GetString(dataReader, "TicketSequence", String.Empty);
			ticket.ContactID = DataAccess.GetInt32(dataReader, "ContactID", 0);
			ticket.Email = DataAccess.GetString(dataReader, "Email", String.Empty);
			ticket.Name = DataAccess.GetString(dataReader, "Name", String.Empty);
			ticket.Subject = DataAccess.GetString(dataReader, "Subject", String.Empty);
			ticket.Description = DataAccess.GetString(dataReader, "Description", String.Empty);
			ticket.Attachment = DataAccess.GetString(dataReader, "Attachment", String.Empty);
			ticket.AssignedToEmployeeID = DataAccess.GetInt32(dataReader, "AssignedToEmployeeID", 0);
			ticket.Status = DataAccess.GetString(dataReader, "Status", String.Empty);
			ticket.Priority = DataAccess.GetString(dataReader, "Priority", String.Empty);
			ticket.ManWorkingHours = DataAccess.GetString(dataReader, "ManWorkingHours", String.Empty);
			ticket.PercentageCompleted = DataAccess.GetString(dataReader, "PercentageCompleted", String.Empty);
			ticket.Type = DataAccess.GetString(dataReader, "Type", String.Empty);
			ticket.Source = DataAccess.GetString(dataReader, "Source", String.Empty);
			ticket.IsResolved = DataAccess.GetBoolean(dataReader, "IsResolved", false);
			ticket.IsClosed = DataAccess.GetBoolean(dataReader, "IsClosed", false);
			ticket.FirstResponseDue = DataAccess.GetBoolean(dataReader, "FirstResponseDue", false);
			ticket.ResolutionDue = DataAccess.GetDateTime(dataReader, "ResolutionDue", DateTime.MinValue);
			ticket.Tags = DataAccess.GetString(dataReader, "Tags", String.Empty);
			ticket.DateAdded = DataAccess.GetDateTime(dataReader, "DateAdded", DateTime.MinValue);
			ticket.DateModified = DataAccess.GetDateTime(dataReader, "DateModified", DateTime.MinValue);
			ticket.UpdatedByUser = DataAccess.GetString(dataReader, "UpdatedByUser", String.Empty);

			return ticket;
		}

	}
	}
