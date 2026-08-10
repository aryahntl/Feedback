import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { EditorComponent } from 'smart-webcomponents-angular/editor';
import { Api, keys } from '../services/api';
import { GlobalSelectedOrg, OrganizationService } from '../services/organization.service';
// Add to your existing rxjs imports at the top of the file:
import { forkJoin, of, from } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';
import { DomSanitizer, SafeHtml, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-ticket-response',
  templateUrl: './ticket-response.component.html',
  styleUrls: ['./ticket-response.component.css']
})
export class TicketResponseComponent implements OnChanges {

  @Input() TicketResponseDetailData: any = [];
  @Input() ticketResponseSection: boolean = false;
  @Input() priorityOptions: any = [];
  @Input() statusOption: any = [];
  @Input() typeOption: any = [];
  @Input() EmployeeNameList: any = [];
  @Input() loggedInUser: any;
  @Input() timeLineSection: boolean = false;
  @Input() TimeLineData: any = [];
  @Input() selectedTicketArray: any = [];
  @Input() smartwindow: any;

  @Output() TicketParameters = new EventEmitter<any>();      
  @Output() ticketDescriptionUpdated = new EventEmitter<any>(); 
  @ViewChild('editor2', { read: EditorComponent, static: false }) editor2!: EditorComponent;
  @ViewChild('editorReply', { read: EditorComponent, static: false }) editorReply!: EditorComponent;
  @ViewChild('descEditor', { read: EditorComponent, static: false }) descEditor!: EditorComponent;
  @ViewChild('responseEditor', { read: EditorComponent, static: false }) responseEditor!: EditorComponent;

  private pendingDescriptionValue: string | null = null;
  private pendingResponseValue: string | null = null;

  editResponseID: any = null;
  editedResponseDescription: any = '';
  ticketResponseDetailData: any = [];
  addCommentBoxSection: boolean = false;
  replyToMailSection: boolean = false;
  selectedCommentType: string = 'Private';
  commentDescription: any = '';
  notifyToAgent: any;
  replyEmailAddress: any;
  sendMailSelectedOption: any = 1;
  selectedFiles: File[] = [];
  uploadMessage: string = '';
  selectedDocumentList: any = [];
  FileUrl: any = '';

  editDescriptionTicketID: any = null;
  editedDescription: any = [];

  updateButtonStatus: boolean = false;
  updateStatus: boolean = false;
  UpdateStatusMessage: string = '';

  globalOrg: GlobalSelectedOrg;
  ticketDeleted = false;
  deletedTicketId: number | null = null;
  previewVisible: boolean = false;
  previewFileName: string = '';
  previewFileType:
    | 'image'
    | 'pdf'
    | 'html'
    | 'text'
    | 'audio'
    | 'video'
    | 'word'
    | 'excel'
    | 'powerpoint'
    | 'archive'
    | 'other' = 'other';
  previewFileSrc: SafeResourceUrl | null = null;
  private previewObjectUrl: string | null = null;
  ticketActivityLog: any[] = [];
  showActivityLogSection: boolean = false;
  loadingActivityLog: boolean = false;
  showTicketProperties: boolean = true;

  private readonly ACTIVITY_LOG_IGNORE_FIELDS = new Set(['DateModified']);

  private readonly ACTIVITY_FIELD_LABELS: { [key: string]: string } = {
    AssignedToEmployeeID: 'Assigned To',
    ManWorkingHours: 'Man Hours',
    PercentageCompleted: '% Completed',
    IsResolved: 'Resolved',
    IsClosed: 'Closed',
    FirstResponseDue: 'First Response Due',
    ResolutionDue: 'Resolution Due',
    UpdatedByUser: 'Updated By',
    DateAdded: 'Date Added',
    TicketSequence: 'Ticket Sequence',
    ContactID: 'Contact',
    OrganizationID: 'Organization'
  };

  toolbarItems: any = ['Bold', 'Italic', 'Underline', 'StrikeThrough',
    'FontName', 'FontSize', 'FontColor', 'BackgroundColor',
    'LowerCase', 'UpperCase', '|',
    'Formats', 'Alignment', 'OrderedList', 'UnorderedList',
    'Outdent', 'Indent', '|',
    'hyperlink', 'table', 'Image', '|', 'ClearFormat', 'Print',
    'SourceCode', 'splitmode', 'FullScreen', '|', 'Undo', 'Redo', 'subscript', 'superscript', 'delete'];
    ticketResponseDeletedID: any;
    editTicketID: any;

  constructor(private api: Api, private sanitizer: DomSanitizer, private orgServices: OrganizationService) {
    this.orgServices.currentOrg.subscribe(x => this.globalOrg = x);
  }


  previewAttachment(documentID: any, fileName: string) {
    const query = "OrganizationID=" + this.globalOrg.organizationID +
      " and DocumentID =" + documentID;

    this.api.postUrlData("DocumentSelectAllByQuery?Query=" + query, null)
      .subscribe((data: any) => {

        const doc = (data.DocumentList || [])[0];
        if (!doc) {
          return;
        }

        this.api.downloadFile(doc.Description, doc.FileName)
          .subscribe((response: Blob) => {

            const displayName = doc.OriginalFileName || doc.FileName || fileName;
            const ext = (displayName.split('.').pop() || '').toLowerCase();

            // Types browsers can preview
            const imageTypes = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'svg', 'ico'];
            const textTypes = [
              'txt', 'csv', 'log',
              'json', 'xml', 'sql',
              'js', 'ts', 'css',
              'cs', 'java', 'cpp', 'c',
              'h', 'py', 'php',
              'rb', 'go', 'sh',
              'bat', 'ps1', 'md',
              'yaml', 'yml'
            ];
            const audioTypes = ['mp3', 'wav', 'ogg', 'aac', 'm4a', 'flac'];
            const videoTypes = ['mp4', 'webm', 'mov', 'avi', 'mkv', 'wmv'];

            if (imageTypes.includes(ext)) {
              this.previewFileType = 'image';
            }
            else if (ext === 'pdf') {
              this.previewFileType = 'pdf';
            }
            else if (['html', 'htm'].includes(ext)) {
              this.previewFileType = 'html';
            }
            else if (textTypes.includes(ext)) {
              this.previewFileType = 'text';
            }
            else if (audioTypes.includes(ext)) {
              this.previewFileType = 'audio';
            }
            else if (videoTypes.includes(ext)) {
              this.previewFileType = 'video';
            }
            else if (['doc', 'docx', 'rtf', 'odt'].includes(ext)) {
              this.previewFileType = 'word';
            }
            else if (['xls', 'xlsx', 'xlsm', 'ods'].includes(ext)) {
              this.previewFileType = 'excel';
            }
            else if (['ppt', 'pptx', 'pps', 'ppsx', 'odp'].includes(ext)) {
              this.previewFileType = 'powerpoint';
            }
            else if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
              this.previewFileType = 'archive';
            }
            else {
              this.previewFileType = 'other';
            }

            const url = URL.createObjectURL(response);

            this.previewObjectUrl = url;
            this.previewFileName = displayName;

            // Only assign a preview URL for types the browser can actually display.
            if ([
              'image',
              'pdf',
              'html',
              'text',
              'audio',
              'video'
            ].includes(this.previewFileType)) {

              this.previewFileSrc =
                this.sanitizer.bypassSecurityTrustResourceUrl(url);

            } else {

              this.previewFileSrc = null;
            }

            this.previewVisible = true;

          }, error => {
            console.error('Preview failed:', error);
          });

      });
  }

  closeAttachmentPreview() {
    if (this.previewObjectUrl) {
      window.URL.revokeObjectURL(this.previewObjectUrl);
    }
    this.previewVisible = false;
    this.previewFileSrc = null;
    this.previewObjectUrl = null;
  }

  downloadPreviewedFile() {
    if (!this.previewObjectUrl) return;
    const link = document.createElement('a');
    link.href = this.previewObjectUrl;
    link.download = this.previewFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  private toISTDateTime(): string {
    const now = new Date();
    const istOffsetMs = 5.5 * 60 * 60000; // IST is UTC+5:30
    const istShifted = new Date(now.getTime() + istOffsetMs);
    // toISOString() always appends 'Z' (UTC) — strip it since these are actually IST wall-clock values
    return istShifted.toISOString().slice(0, -1); // "2026-07-08T18:55:00.000"
  }

  getPercentage(ticket: any): number {
    const val = Number(ticket.PercentageCompleted);
    if (ticket.PercentageCompleted === null || ticket.PercentageCompleted === undefined ||
      ticket.PercentageCompleted === '' || isNaN(val)) {
      return 0;
    }
    return Math.min(100, Math.max(0, val));
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['TicketResponseDetailData'] && this.TicketResponseDetailData && this.TicketResponseDetailData.length > 0) {
      this.addCommentBoxSection = false;
      this.replyToMailSection = false;
      this.editDescriptionTicketID = null;
      this.editedDescription = '';
      this.updateButtonStatus = false;
      this.updateStatus = false;
      this.FillTicketResponseDetail();
      this.ticketResponseSection = true;
      this.ticketDeleted = false;
    }
  }

  ngAfterViewChecked() {
    if (this.descEditor && this.pendingDescriptionValue !== null) {
      this.descEditor.value = this.pendingDescriptionValue;
      this.pendingDescriptionValue = null;
    }
    if (this.responseEditor && this.pendingResponseValue !== null) {
      this.responseEditor.value = this.pendingResponseValue;
      this.pendingResponseValue = null;
    }
  }

  getFirstWordCapitalized(name: string): string {
    if (!name) return '';
    const firstWord = name.split(' ')[0];
    return firstWord.charAt(0).toUpperCase();
  }

  humanizeFieldName(field: string): string {
    if (this.ACTIVITY_FIELD_LABELS[field]) {
      return this.ACTIVITY_FIELD_LABELS[field];
    }
    return field.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
  }

  resolveAgentName(employeeID: any): string {
    if (employeeID === null || employeeID === undefined || employeeID === '' || employeeID === 'null') {
      return '---';
    }
    const match = (this.EmployeeNameList || []).find(e => e.EmployeeID == employeeID);
    return match ? match.FullName : ('Employee #' + employeeID);
  }

  parseActivityDescription(description: string): { field: string; label: string; oldValue: string; newValue: string }[] {
    if (!description) { return []; }

    const changes: { field: string; label: string; oldValue: string; newValue: string }[] = [];
    const regex = /(\w+)\s+Old\s*:\s*(.*?)\s*New\s*:\s*(.*?)(?=\s+\w+\s+Old\s*:|$)/g;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(description)) !== null) {
      const field = match[1];
      if (this.ACTIVITY_LOG_IGNORE_FIELDS.has(field)) { continue; }

      let oldValue = (match[2] || '').trim();
      let newValue = (match[3] || '').trim();

      if (field === 'AssignedToEmployeeID') {
        oldValue = this.resolveAgentName(oldValue);
        newValue = this.resolveAgentName(newValue);
      }

      changes.push({
        field,
        label: this.humanizeFieldName(field),
        oldValue: oldValue || '(empty)',
        newValue: newValue || '(empty)'
      });
    }

    return changes;
  }

  FillTicketActivityLog(ticketID: any) {
    this.loadingActivityLog = true;
    const query = "EntityType='Ticket' and Entity=" + ticketID;

    this.api.postUrlData("CapsAIUserActivityLogSelectAllByQuery?Query=" + query, null).subscribe(
      (data: any) => {
        const logList = data.CapsAIUserActivityLogList || [];

        this.ticketActivityLog = logList
          .map(log => ({
            ...log,
            changes: this.parseActivityDescription(log.Description)
          }))
          .filter(log => log.changes.length > 0)
          .sort((a, b) => new Date(b.DateAdded).getTime() - new Date(a.DateAdded).getTime());

        this.loadingActivityLog = false;
      },
      error => {
        console.error('Failed to load ticket activity log:', error);
        this.loadingActivityLog = false;
      }
    );
  }

  ToggleActivityLogSection(ticket: any) {
    this.showActivityLogSection = true;
    this.showTicketProperties = false;
    if (this.showActivityLogSection) {
      this.FillTicketActivityLog(ticket.TicketID);
    }
  }

  ToggleTikcetPropertiesSection(ticket:any) {
    this.showActivityLogSection = false;
    this.showTicketProperties = true;
  }

  safeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html || '');
  }

  FillTicketResponseDetail() {
    const ticketID = this.TicketResponseDetailData[0].TicketID;

    this.api.postUrlData("DocumentSelectAllByQuery?Query=EntityID=" + ticketID, null).subscribe((doc: any) => {
      const docList = doc.DocumentList || [];
      this.TicketResponseDetailData.forEach(item => {
        item.DocumentList = docList.filter(d => parseInt(d.EntityID) === parseInt(item.TicketID));
      });
    });

    this.api.postUrlData("TicketResponseSelectAllByTicketID?TicketID=" + ticketID, null).subscribe((data: any) => {
      this.ticketResponseDetailData = data.TicketResponseList || [];
      this.selectedDocumentList = [];

      this.ticketResponseDetailData.forEach(comment => {
        this.api.postUrlData("DocumentSelectAllByQuery?Query=EntityID=" + comment.TicketResponseID, null)
          .subscribe((cdoc: any) => {
            this.selectedDocumentList.push(...(cdoc.DocumentList || []));
            this.mapDocumentsToComments();
          });
      });
    });
  }

  mapDocumentsToComments() {
    this.ticketResponseDetailData.forEach(comment => {
      comment.DocumentList = this.selectedDocumentList.filter(
        d => d.EntityID == parseInt(comment.TicketResponseID)
      );
    });
  }

  autoGrow(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }

  EditTicketDescription(ticket: any) {
    this.editTicketID = ticket.TicketID;
    this.editDescriptionTicketID = ticket.TicketID;
    this.pendingDescriptionValue = ticket.Description || '';

    setTimeout(() => {
      const el = document.querySelector('textarea.subject-editor') as HTMLTextAreaElement;
      if (el) {
        el.style.height = 'auto';
        el.style.height = el.scrollHeight + 'px';
      }
    });
  }

  CancelEditDescription() {
    this.editDescriptionTicketID = null;
    this.pendingDescriptionValue = null;
  }


  SaveTicketDescription(ticket: any) {
    let finalHtml: string | undefined;
    if (this.descEditor) {
      finalHtml = this.cleanEditorContent(this.descEditor.value);
    }

    // fall back to existing description if editor produced nothing usable
    const hasNewContent = !!finalHtml && finalHtml.trim().length > 0;

    let selectedticket = this.TicketResponseDetailData.find(item => item.TicketID === ticket.TicketID);
    if (!selectedticket) return;

    const item = selectedticket;
    const descriptionToSave = hasNewContent ? finalHtml : item.Description;

    var body = {
      "TicketID": item.TicketID,
      "OrganizationID": item.OrganizationID,
      "TicketSequence": item.TicketSequence,
      "ContactID": item.ContactID,
      "Email": item.Email,
      "Name": item.Name,
      "Subject": ticket.Subject,
      "Description": descriptionToSave,
      "Attachment": item.Attachment,
      "AssignedToEmployeeID": ticket.AssignedToEmployeeID,
      "Status": ticket.Status,
      "Priority": ticket.Priority,
      "ManWorkingHours": (ticket.ManWorkingHours).toString(),
      "PercentageCompleted": (ticket.PercentageCompleted ? ticket.PercentageCompleted : "0").toString(),
      "Type": ticket.Type,
      "Source": item.Source,
      "IsResolved": item.IsResolved,
      "IsClosed": item.IsClosed,
      "FirstResponseDue": item.FirstResponseDue,
      "ResolutionDue": item.ResolutionDue,
      "Tags": item.Tags,
      "DateAdded": item.DateAdded,
      "DateModified": this.toISTDateTime(),
      "UpdatedByUser": localStorage.getItem(keys.updatedByUser),
    };

    this.api.postUrlData("TicketUpdate", JSON.stringify(body)).subscribe((data: any) => {
      ticket.Description = descriptionToSave;
      this.editDescriptionTicketID = null;
      this.editTicketID = null;
    });
  }

  DeleteTicketAndTicketResponse(ticket: any) {
    let query = "TicketID=" + ticket.TicketID;
    this.api.postUrlData("TicketResponseSelectAllByQuery?Query=" + query,null).subscribe((data: any) => {
      let responses = data.TicketResponseList || [];
      if (responses.length === 0) {
        this.api.postUrlData("TicketDelete?TicketID=" + ticket.TicketID, null).subscribe((data: any) => {
          this.deletedTicketId = ticket.TicketID;
          this.TicketResponseDetailData = [];
          this.ticketResponseDetailData = [];
        });
        this.ticketResponseSection = false;
        this.ticketDeleted = true;
        return;
      }

      let requests = responses.map(ticketResponse =>
        this.api.postUrlData("TicketResponseDelete?TicketResponseID=" + ticketResponse.TicketResponseID,null)
      );

      forkJoin(requests).subscribe(() => {
        this.api.postUrlData("TicketDelete?TicketID=" + ticket.TicketID, null).subscribe((data: any) => {
          this.deletedTicketId = ticket.TicketID;
        });
        this.TicketResponseDetailData = [];
        this.ticketResponseDetailData = [];
        this.ticketResponseSection = false;
        this.ticketDeleted = true;
      });

    });

  }

  closeDeleteSection() {
    this.ticketResponseSection = true;
    this.ticketDeleted = false;
    this.FillTicketResponseDetail();
    if (this.smartwindow) {
      this.smartwindow.close();
    }
  }

  DeleteTicketResponse(ticketResponseDetailData) {
    this.api.postUrlData("TicketResponseDelete?TicketResponseID=" + ticketResponseDetailData[0].TicketResponseID, null).subscribe((data: any) => {
      this.ticketResponseDeletedID = ticketResponseDetailData[0].TicketResponseID;
      this.ticketResponseSection = false;
      this.ticketDeleted = true;
    });
  }

  onDropDownParameterChange() {
    this.updateButtonStatus = false;
    this.updateStatus = false;
  }

  updateTicketParameters(ticket: any) {
    const body = {
      "TicketID": ticket.TicketID,
      "OrganizationID": ticket.OrganizationID,
      "TicketSequence": ticket.TicketSequence,
      "ContactID": ticket.ContactID,
      "Email": ticket.Email,
      "Name": ticket.Name,
      "Subject": ticket.Subject,
      "Description": ticket.Description,
      "Attachment": ticket.Attachment,
      "AssignedToEmployeeID": ticket.AssignedToEmployeeID,
      "Status": ticket.Status,
      "Priority": ticket.Priority,
      "ManWorkingHours": (ticket.ManWorkingHours).toString(),
      "PercentageCompleted": (ticket.PercentageCompleted ? ticket.PercentageCompleted : "0").toString(),
      "Type": ticket.Type,
      "Source": ticket.Source,
      "IsResolved": ticket.IsResolved,
      "IsClosed": ticket.IsClosed,
      "FirstResponseDue": ticket.FirstResponseDue,
      "ResolutionDue": ticket.ResolutionDue,
      "Tags": ticket.Tags,
      "DateAdded": ticket.DateAdded,
      "DateModified": this.toISTDateTime(),
      "UpdatedByUser": localStorage.getItem(keys.updatedByUser)
    };
    this.api.postUrlData("TicketUpdate", JSON.stringify(body)).subscribe(() => {
      this.updateButtonStatus = true;
      this.updateStatus = true;
      this.UpdateStatusMessage = "Record Updated " + this.toISTDateTime().replace("T"," ").split(".")[0];
      this.TicketParameters.emit(ticket);
    });
  }

  // ---------- Comments ----------
  AddTicketCommentSection(ticket:any) {
    this.addCommentBoxSection = true;
    this.notifyToAgent = ticket.Email;
  }

  CancelTicketCommentSection() {
    this.addCommentBoxSection = false;
    this.commentDescription = '';
  }

  cleanEditorContent(html: string): string {
    const div = document.createElement('div');
    div.innerHTML = html;

    const KEEP_ATTRS = new Set([
      'style', 'class', 'src', 'href', 'alt', 'title',
      'width', 'height', 'target', 'rel',
      'colspan', 'rowspan', 'data-filename', 'data-id'
    ]);

    const all = div.getElementsByTagName('*');
    for (let i = 0; i < all.length; i++) {
      const el = all[i] as Element;
      Array.from(el.attributes).forEach(attr => {
        const name = attr.name.toLowerCase();
        if (name.startsWith('_ngcontent-') || name.startsWith('ng-reflect-')) {
          el.removeAttribute(attr.name);
          return;
        }
        if (!KEEP_ATTRS.has(name)) {
          el.removeAttribute(attr.name);
        }
      });
    }
    return div.innerHTML;
  }

  AddTicketComment(ticketID) {
    const selectedTicket = this.TicketResponseDetailData.filter(item => item.TicketID === ticketID);

    const requests = selectedTicket.map(item => {
      const body = {
        "TicketResponseID": "-1",
        "TicketID": item.TicketID,
        "ResponseType": this.selectedCommentType,
        "EmployeeID": item.AssignedToEmployeeID,
        "Description": this.cleanEditorContent(this.editor2 ? this.editor2.value : ''),
        "Attachment": item.Attachment,
        "NotificationEmails": this.notifyToAgent,
        "Signature": item.Signature,
        "DateAdded": this.toISTDateTime(),
        "DateModified": this.toISTDateTime(),
        "UpdatedByUser": localStorage.getItem(keys.updatedByUser)
      };
      return this.api.postUrlData("TicketResponseInsert", JSON.stringify(body));
    });

    forkJoin(requests).subscribe((results: any) => {
      this.uploadFiles(results[0].TicketResponseID);
      this.addCommentBoxSection = false;
      this.FillTicketResponseDetail();
    });
  }

  // ---------- Reply by email ----------
  ReplySection(ticket:any) {
    this.replyToMailSection = true;
    this.notifyToAgent = ticket.Email;
  }

  CancelReplyToMailSection() {
    this.replyToMailSection = false;
  }


  ReplyOnEmail() {
    let selectedTicketStatus;
    if (this.sendMailSelectedOption == 1) {
      selectedTicketStatus = 'Closed';
    } else if (this.sendMailSelectedOption == 2) {
      selectedTicketStatus = 'Resolved';
    } else {
      selectedTicketStatus = 'Pending';
    }

    const selectedTicket = this.TicketResponseDetailData.filter(item => item.TicketID === this.selectedTicketArray[0].TicketID);
    let capturedReplyBody = this.editorReply ? this.editorReply.value : '';
    let cleanedReplyBody = this.cleanEditorContent(capturedReplyBody);

    selectedTicket.forEach(item => {
      const body = {
        "TicketID": item.TicketID,
        "OrganizationID": item.OrganizationID,
        "TicketSequence": item.TicketSequence,
        "ContactID": item.ContactID,
        "Email": item.Email,
        "Name": item.Name,
        "Subject": item.Subject,
        "Description": item.Description,
        "Attachment": item.Attachment,
        "AssignedToEmployeeID": item.AssignedToEmployeeID,
        "Status": selectedTicketStatus,
        "Priority": item.Priority,
        "ManWorkingHours": (item.ManWorkingHours).toString(),
        "PercentageCompleted": (item.PercentageCompleted ? item.PercentageCompleted : "0").toString(),
        "Type": item.Type,
        "Source": item.Source,
        "IsResolved": item.IsResolved,
        "IsClosed": item.IsClosed,
        "FirstResponseDue": item.FirstResponseDue,
        "ResolutionDue": item.ResolutionDue,
        "Tags": item.Tags,
        "DateAdded": item.DateAdded,
        "DateModified": this.toISTDateTime(),
        "UpdatedByUser": localStorage.getItem(keys.updatedByUser),
      };
      this.api.postUrlData("TicketUpdate", JSON.stringify(body)).subscribe(() => {
        item.Status = selectedTicketStatus;
        this.TicketParameters.emit(item);
      });
    });
    let capturedNotifyTo = this.notifyToAgent;
    let capturedSubject = this.selectedTicketArray[0].Subject;//" TicketID: #" + this.selectedTicketArray[0].TicketID + " Status:" + selectedTicketStatus+" "+

    selectedTicket.forEach(item => {
      const body = {
        "TicketResponseID": "-1",
        "TicketID": item.TicketID,
        "ResponseType": item.ResponseType,
        "EmployeeID": item.AssignedToEmployeeID,
        "Description": this.cleanEditorContent(this.editorReply ? this.editorReply.value : ''),
        "Attachment": item.Attachment,
        "NotificationEmails": this.notifyToAgent,
        "Signature": item.Signature,
        "DateAdded": this.toISTDateTime(),
        "DateModified": this.toISTDateTime(),
        "UpdatedByUser": localStorage.getItem(keys.updatedByUser)
      };
      this.api.postUrlData("TicketResponseInsert", JSON.stringify(body)).subscribe((data: any) => {
        this.uploadFiles(data.TicketResponseID);
        
        this.FillTicketResponseDetail();
        this.SendEmail(capturedNotifyTo, capturedSubject, cleanedReplyBody,'',item.TicketSequence);
      });
    });
    this.addCommentBoxSection = false;
    this.replyToMailSection = false;
    this.commentDescription = '';
  }

  getNotifyEmailList(): string[] {
    return this.notifyToAgent
      ? this.notifyToAgent.split(',').map(e => e.trim()).filter(e => e.length > 0)
      : [];
  }

  isValidEmailList(): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return this.getNotifyEmailList().every(email => emailRegex.test(email));
  }

  SendEmail(emailTo: string, subject: string, body: string, ccEmailAddress:string, emailMessageID:string) {
     let fromEmail = 'vedantatechteam@gmail.com';
     

    this.api.sendEmail(fromEmail, emailTo, subject, body, ccEmailAddress,this.FileUrl, emailMessageID).subscribe({
      next: () => {
        this.notifyToAgent = '';
        this.commentDescription = '';
      },
      error: (error) => {
        console.error('Error sending email:', error);
      }
    });
  }

  onFileSelected(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFiles = Array.from(event.target.files);
    }
  }

  attachFiles() {
    this.uploadFiles(null);
  }

  uploadFiles(ticketResponseID: any) {
    if (this.selectedFiles.length === 0 || this.selectedFiles == null) {
      this.uploadMessage = 'Please select files first!';
      return;
    }

    if (ticketResponseID) {
      this.api.postUrlData("TicketResponseSelect?TicketResponseID=" + ticketResponseID, null)
        .subscribe((resu: any) => {
          const responseupdate = resu.TicketResponseList || [];
          responseupdate.forEach(item => {
            const entityType = 'TicketResponse';
            const entityID = item.TicketResponseID;
            const filePurpose = 'Ticket';

            this.api.uploadFiles(this.selectedFiles, entityType, entityID, filePurpose).subscribe(
              response => {
                const body = {
                  "DocumentID": "-1",
                  "OrganizationID": this.globalOrg.organizationID,
                  "DocumentType": "",
                  "EntityType": entityType,
                  "EntityID": entityID.toString(),
                  "Description": filePurpose,
                  "OriginalFileName": response.OriginalFileName,
                  "FileName": response.FileName,
                  "DateAdded": this.toISTDateTime(),
                  "DateModified": this.toISTDateTime(),
                  "UpdatedByUser": localStorage.getItem(keys.updatedByUser)
                };
                this.api.postUrlData("DocumentInsert", JSON.stringify(body)).subscribe(() => {
                  this.uploadMessage = 'Upload Successful!';
                  this.FileUrl = response.FileUrl;
                  this.getFileDownloadLink();
                  this.FillTicketResponseDetail();
                  this.selectedFiles = [];
                });
                
              },
              error => {
                this.uploadMessage = 'Error uploading files!';
                console.error('Error:', error);
              }
            );
          });
        });
    } else {
      const entityType = 'Ticket';
      const entityID = this.TicketResponseDetailData[0].TicketID;
      const filePurpose = 'Ticket';

      this.api.uploadFiles(this.selectedFiles, entityType, entityID, filePurpose).subscribe(
        response => {
          const body = {
            "DocumentID": "-1",
            "OrganizationID": this.globalOrg.organizationID,
            "DocumentType": "",
            "EntityType": entityType,
            "EntityID": entityID.toString(),
            "Description": filePurpose,
            "OriginalFileName": response.OriginalFileName,
            "FileName": response.FileName,
            "DateAdded": this.toISTDateTime(),
            "DateModified": this.toISTDateTime(),
            "UpdatedByUser": localStorage.getItem(keys.updatedByUser)
          };
          this.api.postUrlData("DocumentInsert", JSON.stringify(body)).subscribe(() => {
            this.uploadMessage = 'Upload Successful!';
            this.FileUrl = response.FileUrl;
            //this.SendEmail(capturedNotifyTo, capturedSubject, cleanedReplyBody);
            this.getFileDownloadLink();
            this.FillTicketResponseDetail();
            this.selectedFiles = [];
          });
          this.uploadMessage = 'Upload Successful!';
          this.FileUrl = response.FileUrl;
          //this.SendEmail(capturedNotifyTo, capturedSubject, cleanedReplyBody);
          this.getFileDownloadLink();
          this.selectedFiles = [];
        },
        error => {
          this.uploadMessage = 'Error uploading files!';
          console.error('Error:', error);
        }
      );
    }
  }

  downloadFiles(documentID: any) {
    const query = "OrganizationID=" + this.globalOrg.organizationID +
      " and DocumentID =" + documentID;
    this.api.postUrlData("DocumentSelectAllByQuery?Query=" + query, null).subscribe((data: any) => {
      (data.DocumentList || []).forEach(item => {
        this.api.downloadFile(item.Description, item.FileName).subscribe((response: Blob) => {
          const blob = new Blob([response], { type: response.type });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = item.DocumentType;// || item.FileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        }, error => {
          console.error("File download failed:", error);
        });
      });
    });
  }

  getFileDownloadLink() {
    // Placeholder kept for parity with the icon-mapping used elsewhere; icons are resolved per file in the template.
  }

  EditTicketResponse(detailItem: any) {
    this.editResponseID = detailItem.TicketResponseID;
    this.pendingResponseValue = detailItem.Description || '';
  }

  CancelEditResponse() {
    this.editResponseID = null;
    this.pendingResponseValue = null;
  }

  SaveTicketResponse(detailItem: any) {
    const finalHtml = this.cleanEditorContent(this.responseEditor.value);

    const body = {
      "TicketResponseID": detailItem.TicketResponseID,
      "TicketID": detailItem.TicketID,
      "ResponseType": detailItem.ResponseType,
      "EmployeeID": detailItem.AssignedToEmployeeID,
      "Description": finalHtml,
      "Attachment": detailItem.Attachment,
      "NotificationEmails": detailItem.NotificationEmails,
      "Signature": detailItem.Signature,
      "DateAdded": detailItem.DateAdded,
      "DateModified": this.toISTDateTime(),
      "UpdatedByUser": localStorage.getItem(keys.updatedByUser)
    };

    this.api.postUrlData("TicketResponseUpdate", JSON.stringify(body)).subscribe((data: any) => {
      detailItem.Description = finalHtml;
      this.editResponseID = null;
    });
  }

  previewImageSrc: string | null = null;

  onContentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.tagName === 'IMG') {
      this.previewImageSrc = (target as HTMLImageElement).src;
    }
  }

  closePreview(): void {
    this.previewImageSrc = null;
  }

  downloadImage(): void {
    if (!this.previewImageSrc) return;
    const link = document.createElement('a');
    link.href = this.previewImageSrc;
    link.download = `attachment-${new Date().getTime()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
