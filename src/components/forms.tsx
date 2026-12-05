"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/types";
import { login, register } from "@/server/auth-actions";
import { changePassword, updateProfile } from "@/server/account-actions";
import { sendMessage } from "@/server/contact-actions";
import { savePost, saveUser } from "@/server/admin-actions";

function Note({ state }: { state: FormState }) {
  if (state.error) return <p className="flash flash-bad" role="alert">{state.error}</p>;
  if (state.ok) return <p className="flash flash-ok" role="status">{state.ok}</p>;
  return null;
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="form-grid card">
      <Note state={state} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required defaultValue="user@weaktopic.test" />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <button className="btn btn-ink" type="submit" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, {});
  return (
    <form action={action} className="form-grid card">
      <Note state={state} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} autoComplete="name" />
      </label>
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Password
        <input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" />
      </label>
      <button className="btn btn-ink" type="submit" disabled={pending}>
        {pending ? "Opening" : "Create the account"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, {});
  return (
    <form action={action} className="form-grid card">
      <Note state={state} />
      <label>
        Name
        <input name="name" required defaultValue={name} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" required defaultValue={email} />
      </label>
      <label>
        Subject
        <input name="subject" required maxLength={120} defaultValue="A question about self scores" />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={12} maxLength={2000} placeholder="Tell the studio what you need. Nothing on this form is emailed." />
      </label>
      <button className="btn btn-ink" type="submit" disabled={pending}>
        {pending ? "Sending" : "Send to the studio"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
  notifyOnFiling,
}: {
  name: string;
  phone: string;
  address: string;
  notifyOnFiling: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, {});
  return (
    <form action={action} className="form-grid card">
      <Note state={state} />
      <label>
        Name
        <input name="name" required defaultValue={name} maxLength={80} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} maxLength={40} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} maxLength={180} />
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnFiling" defaultChecked={notifyOnFiling} />
        Leave an in-app notice when a weak topic is filed
      </label>
      <button className="btn btn-ink" type="submit" disabled={pending}>
        {pending ? "Saving" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className="form-grid card">
      <Note state={state} />
      <label>
        Current password
        <input name="current" type="password" required autoComplete="current-password" />
      </label>
      <label>
        New password
        <input name="next" type="password" required minLength={8} maxLength={72} autoComplete="new-password" />
      </label>
      <button className="btn btn-ink" type="submit" disabled={pending}>
        {pending ? "Updating" : "Change password"}
      </button>
    </form>
  );
}

export function UserForm({
  user,
  roles,
  allowRole,
}: {
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    active: boolean;
    notifyOnFiling: boolean;
  };
  roles: Array<{ id: string; name: string }>;
  allowRole: boolean;
}) {
  const [state, action, pending] = useActionState(saveUser, {});
  const learner = roles.find((role) => role.name === "USER");
  return (
    <form action={action} className="form-grid card">
      <Note state={state} />
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label>
        Name
        <input name="name" required defaultValue={user?.name || ""} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" required defaultValue={user?.email || ""} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={user?.phone || ""} maxLength={40} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={user?.address || ""} maxLength={180} />
      </label>
      {allowRole ? (
        <label>
          Role
          <select name="roleId" defaultValue={user?.roleId || learner?.id || ""} required>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <>
          <input type="hidden" name="roleId" value={user?.roleId || learner?.id || ""} />
          <p className="muted">Staff accounts cannot edit roles. New accounts open as learners.</p>
        </>
      )}
      <label>
        {user ? "Replacement password" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={user ? undefined : 8} maxLength={72} required={!user} />
      </label>
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={user ? user.active : true} />
        Account can sign in
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnFiling" defaultChecked={user ? user.notifyOnFiling : true} />
        In-app notice when a topic is filed
      </label>
      <button className="btn btn-ink" type="submit" disabled={pending}>
        {pending ? "Saving" : user ? "Save account" : "Create account"}
      </button>
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    authorName: string;
    published: boolean;
  };
}) {
  const [state, action, pending] = useActionState(savePost, {});
  return (
    <form action={action} className="form-grid card">
      <Note state={state} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" required defaultValue={post?.title || ""} maxLength={140} />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={post?.slug || ""} maxLength={80} />
      </label>
      <label>
        Author
        <input name="authorName" defaultValue={post?.authorName || ""} maxLength={80} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" required defaultValue={post?.excerpt || ""} maxLength={240} />
      </label>
      <label>
        Post
        <textarea name="content" required defaultValue={post?.content || ""} style={{ minHeight: "16rem" }} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={post ? post.published : true} />
        Published on the public journal
      </label>
      <button className="btn btn-ink" type="submit" disabled={pending}>
        {pending ? "Saving" : "Save post"}
      </button>
    </form>
  );
}
