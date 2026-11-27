import "server-only";
import { isValidObjectId } from "mongoose";
import { connection } from "next/server";
import { connectDb, isDbConfigured, reportDbError } from "./db";
import { deleteFile, type StoredFile } from "./media";
import { ApplicationModel, JobModel, type ApplicationDoc, type JobDoc } from "./models";

export type Job = {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  description: string;
  requirements: string[];
  active: boolean;
  createdAt: string;
};

export type JobInput = Omit<Job, "id" | "createdAt">;

export type Application = {
  id: string;
  jobId: string | null;
  jobTitle: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  resume: StoredFile | null;
  status: "new" | "reviewed";
  createdAt: string;
};

const toJob = (d: JobDoc): Job => ({
  id: d._id.toString(),
  title: d.title,
  department: d.department ?? "",
  location: d.location ?? "",
  type: d.type ?? "",
  experience: d.experience ?? "",
  description: d.description ?? "",
  requirements: d.requirements ?? [],
  active: Boolean(d.active),
  createdAt: new Date(d.createdAt).toISOString(),
});

const toApplication = (d: ApplicationDoc): Application => ({
  id: d._id.toString(),
  jobId: d.jobId ? d.jobId.toString() : null,
  jobTitle: d.jobTitle,
  name: d.name,
  email: d.email,
  phone: d.phone,
  message: d.message ?? "",
  resume: d.resume
    ? { id: d.resume.id, filename: d.resume.filename, contentType: d.resume.contentType, size: d.resume.size }
    : null,
  status: d.status,
  createdAt: new Date(d.createdAt).toISOString(),
});

/* ---------- Public ---------- */

export async function getOpenJobs(): Promise<Job[]> {
  await connection();
  if (!isDbConfigured()) return [];
  try {
    await connectDb();
    const docs = await JobModel.find({ active: true }).sort({ createdAt: -1 }).lean<JobDoc[]>();
    return docs.map(toJob);
  } catch (err) {
    reportDbError("careers", err);
    return [];
  }
}

export async function getOpenJob(id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDb();
  const doc = await JobModel.findOne({ _id: id, active: true }).lean<JobDoc>();
  return doc ? toJob(doc) : null;
}

export async function createApplication(
  input: Omit<Application, "id" | "status" | "createdAt" | "jobId"> & { jobId: string | null },
) {
  await connectDb();
  await ApplicationModel.create({
    ...input,
    jobId: input.jobId && isValidObjectId(input.jobId) ? input.jobId : null,
  });
}

/* ---------- Admin ---------- */

export async function listJobsAdmin() {
  await connectDb();
  const docs = await JobModel.find().sort({ createdAt: -1 }).lean<JobDoc[]>();
  return docs.map(toJob);
}

export async function getJobById(id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDb();
  const doc = await JobModel.findById(id).lean<JobDoc>();
  return doc ? toJob(doc) : null;
}

export async function createJob(input: JobInput) {
  await connectDb();
  await JobModel.create(input);
}

export async function updateJob(id: string, input: Partial<JobInput>) {
  if (!isValidObjectId(id)) return;
  await connectDb();
  await JobModel.updateOne({ _id: id }, { $set: input }, { runValidators: true });
}

export async function deleteJob(id: string) {
  if (!isValidObjectId(id)) return;
  await connectDb();
  await JobModel.deleteOne({ _id: id });
}

export async function listApplicationsAdmin() {
  await connectDb();
  const docs = await ApplicationModel.find().sort({ createdAt: -1 }).limit(500).lean<ApplicationDoc[]>();
  return docs.map(toApplication);
}

export async function setApplicationStatus(id: string, status: Application["status"]) {
  if (!isValidObjectId(id)) return;
  await connectDb();
  await ApplicationModel.updateOne({ _id: id }, { $set: { status } }, { runValidators: true });
}

export async function deleteApplication(id: string) {
  if (!isValidObjectId(id)) return;
  await connectDb();
  const prev = await ApplicationModel.findByIdAndDelete(id).lean<ApplicationDoc>();
  await deleteFile(prev?.resume?.id);
}

export async function careerCounts() {
  await connectDb();
  const [openJobs, newApplications] = await Promise.all([
    JobModel.countDocuments({ active: true }),
    ApplicationModel.countDocuments({ status: "new" }),
  ]);
  return { openJobs, newApplications };
}
