---
name: task-management-playbook
description: >-
  Build a free Task Management module on Semantius. Use for requests to build
  a Task Management, task tracking or to-do list system, in any wording.
  Typical entities: Tasks, Projects, Team Members, Teams, Recurring Tasks,
  Project Sections, Checklist Items, Project Template Tasks, Project
  Templates, Tags, Task Tags, Project Members. Agent-first system of record:
  entities, relationships, roles, permissions, rules and business logic, from
  a data model driven by metadata.
---

# Task Management Playbook

Build a Task Management module on the
[Semantius](https://www.semantius.com) operational data platform.
Whether it already exists on the user's instance is unknown until the
module-exists check below. If it exists, extend it. If it does not
exist, build it new.

Features. The core features are always included. Common features are
included in the common setup. Also available features are included only when
the user chooses them in the questionnaire. Every entity and enum belongs to
every feature that needs it and is built once, when at least one of its
features is included, adjusted only by naming rules and by deduplication
against the user's instance.

**Core:**

- Task tracking. Entities: Tasks. Enums: Task Priority, Task Type.
- Projects. Entities: Projects.

**Common:**

- Teams. Entities: Team Members, Teams.
- Recurring tasks. Entities: Recurring Tasks.
- Project sections. Entities: Project Sections, Projects.
- Task checklists. Entities: Checklist Items.
- Project templates. Entities: Project Template Tasks, Project Templates,
  Projects.
- Tags. Entities: Tags, Task Tags.
- Project members. Entities: Project Members, Projects. Enums: Project Role.

**Also available:**

- Project status updates. Entities: Project Status Updates, Projects. Enums:
  Project Health.
- Milestones. Entities: Milestones, Projects.
- Task dependencies. Entities: Task Dependencies. Enums: Dependency Type.
- Task assignments. Entities: Task Assignments.
- Task approvals. Entities: Task Approvals.
- Time tracking. Entities: Time Entries. Enums: Time Category.
- Task templates. Entities: Task Templates.

**On request:**

These features are not part of the setup or the questionnaire. Step 3 tells
the user that they exist. Show the whole list when the user wants to see it.
When the user asks for one, in the initial request or later, build it with
these entities as the starting point. Reuse the ones the module already has.

- Custom workflows. Entities: Workflow Stages, Workflows.
- Task followers. Entities: Task Followers.
- Work by department. Entities: Departments, Projects.
- Work for customers. Entities: Customers, Projects.
- Portfolios. Entities: Portfolios, Projects.
- Sprints. Entities: Sprints.
- Checklist templates. Entities: Checklist Items, Checklist Template
  Items, Checklist Templates.
- Goals. Entities: Goals.
- Timesheet approval. Entities: Time Entries, Timesheets.
- Workload planning. Entities: Job Roles, Projects, Resource Allocations.
- Meeting action items. Entities: Meetings.
- Request forms. Entities: Form Answers, Form Questions, Request Forms,
  Task Requests.
- Tasks in several projects. Entities: Project Tasks, Projects.
- Project budgets. Entities: Project Budgets, Projects, Time Entries.
- Work schedules. Entities: Days Off, Work Schedules.
- Projects in several portfolios. Entities: Portfolio Projects,
  Portfolios, Projects.

**Related domains:**

These are separate systems next to this one, not part of this module, each
with the entities it shares with this playbook. A shared entity may already
exist on the instance, also under another name: look for it first and link
to it.

- Customer Support (Customers, Departments)
- Customer Relationship Management (Customers)
- Human Resources Management (Departments)
- Payroll and Invoicing (Customers, Departments)
- Document Management (Departments)
- Software Development
- Project Management
- Resource Planning
- Goal Management
- Project Financial Management (Customers)
- Work Management (Projects, Tags, Tasks, Team Members, Teams)

Similar products: Asana, ClickUp, monday.com, Trello, Wrike, Microsoft
Planner, Smartsheet.

**Implementation notes (not part of the build):**

What systems of this kind can do with these entities beyond keeping their
records, such as exchanging data with another system, the most used first.
The module works without it, with records entered by hand. A note belongs to
all the entities it names: when one of them is not built, because the user
left out its feature or the entity, the note is dropped too. Set none of it
up during the build, and do not ask about it. Step 5 writes it down for the
user.

- Creating the next recurring task (Recurring Tasks, Tasks): Create the
  next task by itself when the date of a recurring task comes.
- Calendar sync (Tasks): Show tasks with their due dates in each person's
  Google or Outlook calendar and keep them up to date.
- Files from cloud storage (Tasks): Attach files that stay in Google
  Drive, OneDrive or a similar storage to a task.
- Tasks from chat messages (Tasks): Create a task from a message in Slack
  or Microsoft Teams.
- Tasks from email (Tasks): Turn an email that is forwarded or sent to a
  special address into a task.
- Spreadsheet import (Projects, Tasks): Take in existing tasks from an
  Excel or CSV file.
- Requests from a web form (Task Requests): Take in requests from people
  without a user account through a form on a web page.
- Task drafts by AI (Tasks): Suggest tasks, smaller steps or a summary
  with AI from text such as meeting notes.
- Time transfer to payroll or invoicing (Time Entries): Send recorded time
  to the payroll or accounting system.
- CRM sync (Customers, Tasks): Exchange customers and won deals with the
  CRM system, so work can start from there.
- Issue tracker sync (Tasks): Keep tasks and issues in Jira or GitHub the
  same in both systems.
- Code changes on tasks (Tasks): Show the state of a linked code change
  from GitHub on the task.

Requirements, checked first in step 1. Nothing is built before
they are met. Anything missing is offered together, not one
surprise at a time. The requirements are a Semantius instance,
the companion skill (named use-semantius, or semantius-cli in
environments where skills are uploaded), the Semantius CLI, and
Bun. npx skills is optional. In environments that support it,
npx skills can install a missing skill. Tell the user this list
up front.

## Procedure

1. **Install check.** Tell the user the requirements above, then
   "Checking requirements...". Bun runs the check script. If Bun
   itself is missing, offer to install it first (https://bun.sh).
   The script cannot report its own missing runtime. Then, from
   this skill's directory, run `bun scripts/check-install.ts`.
   The script checks install provenance, the Semantius CLI and
   Bun. It does not update skills. Follow its verdicts together,
   not one at a time. A "stop" verdict means a required piece is
   missing. Offer to install it. Install it if the user says
   yes, then rerun the check. Stop only if the user declines. A
   "warn" verdict means proceed, but tell the user what the
   warning says. One warning needs a separate check first: the
   script cannot see uploaded skills, so missing npx provenance
   does not prove the companion skill is missing. Check the
   available skills for use-semantius and for semantius-cli.
   Either name counts as present, including an uploaded skill.
   Treat the companion skill as missing only if neither name is
   available. If it is missing and this environment supports
   npx skills, offer to install it with
   `npx skills add semantius/semantius-cli`, then rerun the
   check. If skills are uploaded or managed by this environment
   and npx cannot install into it, npx will not fix this. Tell
   the user to add or upload the companion skill from
   https://github.com/semantius/semantius-cli through this
   environment's skill settings or upload. The skill name is
   use-semantius. It may appear as semantius-cli after upload.
   Then rerun this step. Stop only if neither companion skill
   is available and the user declines or cannot add it. Read
   the companion skill instructions before building. Check the
   Semantius CLI version against the companion skill docs. If
   the CLI is outdated, warn the user and continue. Do not stop
   for an outdated CLI. If there is no network, skip the
   version check.

2. **Module-exists check.** Tell the user "Checking the instance
   for an existing module…". Then, from this skill's directory, run
   `bun scripts/check-module.ts`. It reports whether module
   `task-management` ("Task Management") already exists. It
   also lists other modules holding these entities as overlap
   evidence. An exact hit means extend that module and never
   rebuild it. For overlap, judge it yourself. Generic entities
   prove nothing. Domain entities suggest this domain under
   another name, so extend that module instead of building a
   twin. Inspect existing entities (users, departments, people)
   and reuse them through the companion skill's deduplication.

3. **Questionnaire or common setup.** The features above decide the
   scope: every entity is in at least one of them. Fields, lifecycle
   states, who takes each step and the instance comparison are
   left to the companion skill. Start with the features. The
   companion skill shows the full entity list after this step,
   before anything is created. If the user asks for details
   earlier, show them.

   First read the initial request against the features above. A feature the
   request already asks for or rules out is taken as answered and is not
   asked again.

   Then ask upfront: "We recommend a short questionnaire first, so the setup
   fits your company. Or we can implement the common setup now." In the same
   message, tell the user what else is possible: "On request we can also add
   Custom workflows, Task followers, Work by department, Work for customers,
   Portfolios and 11 more. Just ask if you want to see the full list." This
   is information, not a question.

   If the user chooses the common setup, or gives no preference, include the
   core features and the common features (Teams, Recurring tasks, Project
   sections, Task checklists, Project templates, Tags, Project members), and
   apply any feature choices already named in the request. Also available
   features (Project status updates, Milestones, Task dependencies, Task
   assignments, Task approvals, Time tracking, Task templates) are included
   only when the request or questionnaire chooses them.

   If the user chooses the questionnaire, ask which features to include, in
   two messages. The core features are always included and are not listed.
   List the common features with the entities each holds, say "We recommend
   including all of these" and ask whether the user wants them all. The
   reply is "all", "none" or the features the user wants. After the answer,
   list the also available features the same way, without a recommendation,
   and ask "Do you want any of these too?" The reply is "none", "all" or the
   features the user wants. With one feature in a list, ask in the singular.
   An included feature brings all its entities and enums. A feature that is
   not included brings none of them. An entity that an included feature also
   has is still built.

   After the questionnaire or the common setup, do not ask a second scope
   question.

4. **Build** per the companion skill, as module
   "Task Management" with slug `task-management`, exactly
   that name and slug, so the next run's check finds it. The
   entity list of the included features is the
   decided scope. Hand it over as decided. Confirm it with the
   user as yes, or add, drop or rename. Never ask all-entities
   versus core-entities. That re-decides scope the user already
   settled. Verify that module verification ends with
   "Nothing created or changed".

5. **Report the counts first.** Start the final response with the
   counts from verification: how many entities, fields, rules and
   relationships were created. If the verification output starts
   with a line containing those counts, copy that counts line
   exactly as the first line of the final response. These numbers
   are the headline result and must always be shown. Never omit
   them, paraphrase them, or partially restate them. Never skip
   the verification run that produces them.

   Before that response, write `task-management-automations-requirements.md`
   with the implementation notes whose entities are all in the module now,
   in the folder you work in, or hand it to the user as a file when there is
   none. Leave out every note with an entity that was not built. For each
   one: what has to happen, the entities it works with, how the work is done
   by hand until then, and what is to be decided (the tool, the connection,
   how often). Set nothing up and ask nothing. When no note is left, write
   no file.

   After the counts, tell the user in one sentence where the file is and
   that the module works without it.

   The user can have any of them set up later, in a separate session, or
   connect it with a tool such as Zapier. When you are asked to, pick the
   most direct way the other tool supports: a webhook if it can send its
   changes, otherwise a schedule for the agent, otherwise a file import.
