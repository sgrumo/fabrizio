defmodule Fabrizio.Factory do
  use ExMachina.Ecto, repo: Fabrizio.Repo

  # Define factories here as you add schemas. Example:
  #
  # def user_factory do
  #   %Fabrizio.Accounts.User{
  #     email: sequence(:email, &"user#{&1}@example.com"),
  #     name: "Test User"
  #   }
  # end
end
