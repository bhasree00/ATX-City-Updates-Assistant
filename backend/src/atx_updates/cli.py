import typer

app = typer.Typer(help="Administrative commands for ingestion and evaluation.")


@app.command()
def status() -> None:
    """Confirm that the administrative container entrypoint is operational."""
    typer.echo("Ingestion scaffold is ready; source ingestion is not implemented yet.")


if __name__ == "__main__":
    app()
